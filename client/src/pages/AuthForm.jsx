import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function AuthForm({ mode }) {
    const isLogin = mode === "login";
    const { user, login, register } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            await (isLogin ? login(email, password) : register(email, password));
            navigate("/my-movies");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    if (user) return <Navigate to="/my-movies" replace />;

    return (
        <section className="auth-card">
            <h1>{isLogin ? "Log in" : "Create your account"}</h1>
            <form onSubmit={handleSubmit} noValidate>
                <div>
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div>
                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                />
                </div>
                <p className="error" role="alert">{error}</p>
                <button className="button" type="submit" disabled={busy}>
                    {busy ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
                </button>
            </form>
            <p className="switch">
                {isLogin ? (
                    <>New here? <Link to="/register">Create an account</Link></>
                ) : (
                    <>Already have an account? <Link to="/login">Log in</Link></>
                )}
            </p>
        </section>
    );
}
