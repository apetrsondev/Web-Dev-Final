import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext.jsx";

export default function Search() {
    const { clearSession } = useAuth();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [added, setAdded] = useState({}); // tmdb_id -> true
    const [status, setStatus] = useState("");

    const handleError = (err) => {
        if (err.status === 401) return clearSession();
        setError(err.message);
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setError("");
        setStatus("");
        setLoading(true);
        try {
            setResults(await api(`/api/search?q=${encodeURIComponent(query)}`));
        } catch (err) {
            handleError(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (movie) => {
        setError("");
        try {
            await api("/api/movies", { method: "POST", body: movie });
            setAdded((a) => ({ ...a, [movie.tmdb_id]: true }));
            setStatus(`Added "${movie.title}" to your list.`);
        } catch (err) {


            if (err.status === 409) {
                setAdded((a) => ({ ...a, [movie.tmdb_id]: true }));
                setStatus(`"${movie.title}" is already on your list.`);
            } else {
                handleError(err);
            }
        }
    };

    return (
        <section>
            <h1>Find a movie</h1>
            <form className="search-form" onSubmit={handleSearch} role="search">
                <label htmlFor="q" className="visually-hidden">Movie title</label>
                <input
                    id="q"
                    type="search"
                    placeholder="Try &quot;Spirited Away&quot;"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    required
                />
                <button className="button" type="submit" disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                </button>

            </form>

            <p className="error" role="alert">{error}</p>
            <p className="status" role="status">{status}</p>

            {results && results.length === 0 && (
                <p className="notice">No movies found for "{query}". Check the spelling or try another title.</p>
            )}

            {results && results.length > 0 && (
                <ul className="result-grid">
                    {results.map((m) => (
                        <li key={m.tmdb_id} className="result">
                            {m.poster_url ? (
                                <img src={m.poster_url} alt={`Poster for ${m.title}`} loading="lazy" />
                            ) : (
                                <div className="no-poster" aria-hidden="true">No poster</div>
                            )}
                            <div className="result-body">
                                <h2>{m.title}</h2>
                                <p className="year">{m.release_year || "Year unknown"}</p>
                                <button
                                    className="button small"
                                    type="button"
                                    onClick={() => handleAdd(m)}
                                    disabled={added[m.tmdb_id]}
                                >
                                    {added[m.tmdb_id] ? "On your list" : "Add to list"}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {results && (
                <p className="after-results"><Link to="/my-movies">Go to my list</Link></p>
            )}
        </section>
    );
}
