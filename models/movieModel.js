const pool = require("../db");

exports.listByUser = async (userId, status) => {
  const params = [userId];
  let sql = "SELECT * FROM movies WHERE user_id = $1";
  if (status) {
    sql += " AND status = $2";
    params.push(status);
  }
  const { rows } = await pool.query(sql + " ORDER BY created_at DESC", params);
  return rows;
};

exports.findById = async (id, userId) => {
  const { rows } = await pool.query(
    "SELECT * FROM movies WHERE id = $1 AND user_id = $2",
    [id, userId]
  );
  return rows[0];
};

exports.create = async (userId, m) => {
  const { rows } = await pool.query(
    `INSERT INTO movies
       (user_id, tmdb_id, title, release_year, poster_url, overview, status, rating, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      userId,
      m.tmdb_id || null,
      m.title,
      m.release_year || null,
      m.poster_url || null,
      m.overview || null,
      m.status || "want_to_watch",
      m.rating || null,
      m.notes || null,
    ]
  );
  return rows[0];
};

exports.update = async (id, userId, { status, rating, notes }) => {
  const { rows } = await pool.query(
    `UPDATE movies SET status = $1, rating = $2, notes = $3
     WHERE id = $4 AND user_id = $5
     RETURNING *`,
    [status, rating || null, notes || null, id, userId]
  );
  return rows[0];
};

exports.remove = async (id, userId) => {
  const { rows } = await pool.query(
    "DELETE FROM movies WHERE id = $1 AND user_id = $2 RETURNING id",
    [id, userId]
  );
  return rows[0];
};
