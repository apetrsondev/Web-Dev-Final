import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext.jsx";

const STATUS_LABELS = {
    want_to_watch: "Want to watch",
    watching: "Watching",
    watched: "Watched",
};

function MovieCard({ movie, onSave, onDelete }) {
    const [status, setStatus] = useState(movie.status);
    const [rating, setRating] = useState(movie.rating ?? "");
    const [notes, setNotes] = useState(movie.notes ?? "");
    const [confirming, setConfirming] = useState(false);
    const [message, setMessage] = useState("");

    const save = async (e) => {
        e.preventDefault();
        setMessage("");
        const ok = await onSave(movie.id, {
            status,
            rating: rating === "" ? null : Number(rating),
            notes,
        });
        if (ok) setMessage("Saved");
    };

    return (
        <li className="stub">
            <div className="stub-poster">
                {movie.poster_url ? (
                    <img src={movie.poster_url} alt={`Poster for ${movie.title}`} loading="lazy" />
                ) : (
                    <div className="no-poster" aria-hidden="true">No poster</div>
                )}
            </div>
            <form className="stub-body" onSubmit={save}>
                <h2>
                    {movie.title}
                    {movie.release_year && <span className="year"> ({movie.release_year})</span>}
                </h2>

                <div className="field-row">
                    <div>
                        <label htmlFor={`status-${movie.id}`}>Status</label>
                        <select id={`status-${movie.id}`} value={status} onChange={(e) => setStatus(e.target.value)}>
                            {Object.entries(STATUS_LABELS).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor={`rating-${movie.id}`}>Rating (1-10)</label>
                        <input
                            id={`rating-${movie.id}`}
                            type="number"
                            min="1"
                            max="10"
                            step="1"
                            value={rating}
                            onChange={(e) => setRating(e.target.value)}
                        />
                    </div>
                </div>

                <label htmlFor={`notes-${movie.id}`}>Notes</label>
                <textarea
                    id={`notes-${movie.id}`}
                    rows="2"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />

                <div className="card-actions">
                    <button className="button small" type="submit">Save changes</button>

                    <button className="button small ghost" type="button" onClick={() => onDelete(movie.id)}>
                        Remove
                    </button>
                    <span className="status" role="status">{message}</span>
                </div>
            </form>
        </li>
    );
}

export default function MyMovies() {
    const { clearSession } = useAuth();
    const [movies, setMovies] = useState([]);
    const [filter, setFilter] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const handleError = (err) => {
        if (err.status === 401) return clearSession();
        setError(err.message);
    };

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");
        api(`/api/movies`)
            .then((data) => !cancelled && setMovies(data))
            .catch((err) => !cancelled && handleError(err))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, [filter]);

    const handleSave = async (id, fields) => {
        setError("");
        try {
            const updated = await api(`/api/movies/${id}`, { method: "PUT", body: fields });
            setMovies((list) => {
                const next = list.map((m) => (m.id === id ? updated : m));
                return next;
            });
            return true;
        } catch (err) {
            handleError(err);
            return false;
        }
    };

    const handleDelete = async (id) => {
        setError("");
        try {
            await api(`/api/movies/${id}`, { method: "DELETE" });
            setMovies((list) => list.filter((m) => m.id !== id));
        } catch (err) {
            handleError(err);
        }
    };

    return (
        <section>
            <h1>My list</h1>

            <p className="error" role="alert">{error}</p>
            {loading && <p className="notice">Loading your list...</p>}

            {!loading && movies.length === 0 && !error && (
                <p className="notice">
                    Your list is empty
                    <Link to="/search">Search For a Movie</Link>
                </p>
            )}

            <ul className="stub-list">
                {movies.map((m) => (
                    <MovieCard
                        key={m.id}
                        movie={m}
                        onSave={handleSave}
                        onDelete={handleDelete}
                    />
                ))}
            </ul>
        </section>
    );
}
