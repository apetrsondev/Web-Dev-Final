import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        api("/auth/me")
            .then((data) => setUser(data.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const login = async (email, password) => {
        const data = await api("/auth/login", { method: "POST", body: { email, password } });
        setUser(data.user);
    };

    const register = async (email, password) => {
        const data = await api("/auth/register", { method: "POST", body: { email, password } });
        setUser(data.user);
    };

    const logout = async () => {
        try {
            await api("/auth/logout", { method: "POST" });
        } catch {
            console.log("error logging out")
        }
        setUser(null);
    };

    const clearSession = useCallback(() => setUser(null), []);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, clearSession }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
