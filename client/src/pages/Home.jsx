import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Home() {
    const { user } = useAuth();
    return (
        <section className="hero">
            <h1>MovieTrax</h1>
            <div className="hero-actions">
                {user ? (
                    <>
                        <Link className="button" to="/search">Find a movie</Link>
                        <Link className="button ghost" to="/my-movies">Open my list</Link>
                    </>
                ) : (
                    <>
                        <Link className="button" to="/register">Create an account</Link>
                        <Link className="button ghost" to="/login">Log in</Link>
                    </>
                )}
            </div>
        </section>
    );
}
