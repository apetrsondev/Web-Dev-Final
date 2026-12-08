CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS movies (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tmdb_id INTEGER,
  title TEXT NOT NULL,
  release_year INTEGER,
  poster_url TEXT,
  overview TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'want_to_watch'
    CHECK (status IN ('want_to_watch', 'watching', 'watched')),
  rating INTEGER CHECK (rating BETWEEN 1 AND 10),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS movies_user_tmdb_unique
  ON movies (user_id, tmdb_id) WHERE tmdb_id IS NOT NULL;
