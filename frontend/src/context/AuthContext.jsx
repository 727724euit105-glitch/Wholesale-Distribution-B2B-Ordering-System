import { createContext, useContext, useEffect, useState } from "react";
import authApi from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(
        localStorage.getItem("token")
    );

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");

        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    const [loading, setLoading] = useState(false);

    const login = async (username, password) => {
        setLoading(true);

        try {
            const data = await authApi.login(username, password);

            // Save JWT token
            localStorage.setItem("token", data.token);

            // Save complete logged-in user information
            const userData = {
                username: data.username,
                role: data.role,
                dealerId: data.dealerId ?? null,
            };

            localStorage.setItem(
                "user",
                JSON.stringify(userData)
            );

            setToken(data.token);
            setUser(userData);

            return data;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
    };

    useEffect(() => {
        const savedToken = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");

        if (!savedToken) {
            setToken(null);
            setUser(null);
            return;
        }

        try {
            if (savedUser) {
                setUser(JSON.parse(savedUser));
            }
        } catch {
            localStorage.removeItem("user");
            setUser(null);
        }
    }, []);

    const value = {
        token,
        user,
        loading,
        isAuthenticated: Boolean(token),
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};