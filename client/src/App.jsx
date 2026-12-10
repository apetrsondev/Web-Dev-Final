import { Routes, Route, NavLink, Navigate, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Search from "./pages/Search.jsx";
import { useAuth } from "./AuthContext.jsx";
import AuthForm from "./pages/AuthForm.jsx";
import MyMovies from "./pages/MyMovies.jsx";



function Protected({ children }) {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };
    return (
        <>
            <header className="site-header">
                <nav aria-label="Main">
                    {user ? (
                        <>
                            <NavLink to="/" className="brand">MovieTrak</NavLink>
                            <NavLink to="/search">Find movies</NavLink>
                            <NavLink to="/my-movies">My list</NavLink>
                            <button type="button" className="link-button" onClick={handleLogout}>
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/" className="brand">MovieTrak</NavLink>
                            <NavLink to="/login">Log in</NavLink>
                            <NavLink to="/register" className="nav-cta">Sign up</NavLink>
                        </>
                    )}
                </nav>
            </header>
            <main>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/search" element={<Protected><Search /></Protected>} />
                    <Route path="/login" element={<AuthForm mode="login" />} />
                    <Route path="/register" element={<AuthForm mode="register" />} />
                    <Route path="/my-movies" element={<Protected><MyMovies /></Protected>} />

                </Routes>
            </main>
        </>
    );
}