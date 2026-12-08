const Movie = require("../models/movieModel");

const STATUSES = ["want_to_watch", "watching", "watched"];

const serverError = (res, err) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
};

// Returns an error message, or null when the fields are valid
function validate({ status, rating }, { statusRequired }) {
  if (statusRequired || status !== undefined) {
    if (!STATUSES.includes(status)) {
      return `Status must be one of: ${STATUSES.join(", ")}`;
    }
  }
  if (rating !== undefined && rating !== null && rating !== "") {
    const n = Number(rating);
    if (!Number.isInteger(n) || n < 1 || n > 10) {
      return "Rating must be a whole number from 1 to 10";
    }
  }
  return null;
}

exports.list = async (req, res) => {
  try {
    const { status } = req.query;
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status filter" });
    }
    res.json(await Movie.listByUser(req.user.id, status));
  } catch (err) {
    serverError(res, err);
  }
};

exports.get = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id, req.user.id);
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch (err) {
    serverError(res, err);
  }
};

exports.add = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    if (!title) return res.status(400).json({ error: "Title is required" });
    const problem = validate(req.body, { statusRequired: false });
    if (problem) return res.status(400).json({ error: problem });
    const movie = await Movie.create(req.user.id, { ...req.body, title });
    res.status(201).json(movie);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "That movie is already on your list" });
    }
    serverError(res, err);
  }
};

exports.update = async (req, res) => {
  try {
    const problem = validate(req.body, { statusRequired: true });
    if (problem) return res.status(400).json({ error: problem });
    const movie = await Movie.update(req.params.id, req.user.id, req.body);
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch (err) {
    serverError(res, err);
  }
};

exports.remove = async (req, res) => {
  try {
    const gone = await Movie.remove(req.params.id, req.user.id);
    if (!gone) return res.status(404).json({ error: "Movie not found" });
    res.json({ message: "Deleted", id: gone.id });
  } catch (err) {
    serverError(res, err);
  }
};

// External API: The Movie Database (TMDB)
exports.search = async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) return res.status(400).json({ error: "Enter a movie title to search" });
    if (!process.env.TMDB_KEY) {
      return res.status(500).json({ error: "Movie search is not configured" });
    }
    const url =
      "https://api.themoviedb.org/3/search/movie" +
      `?api_key=${encodeURIComponent(process.env.TMDB_KEY)}` +
      `&query=${encodeURIComponent(q)}&include_adult=false`;
    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ error: "Movie search is unavailable right now" });
    }
    const data = await response.json();
    res.json(
      data.results.slice(0, 12).map((m) => ({
        tmdb_id: m.id,
        title: m.title,
        release_year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
        poster_url: m.poster_path ? `https://image.tmdb.org/t/p/w342${m.poster_path}` : null,
        overview: m.overview || null,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Movie search is unavailable right now" });
  }
};
