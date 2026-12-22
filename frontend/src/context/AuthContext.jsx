import { createContext, useContext, useState } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("taskmind_user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [loading, setLoading] = useState(false);

    const login = async (email, password) => {
        setLoading(true);

        try {
            const response = await API.post("/auth/login", {
                email,
                password
            });

            const { token, user } = response.data;

            localStorage.setItem("taskmind_token", token);
            localStorage.setItem("taskmind_user", JSON.stringify(user));

            setUser(user);

            return { success: true };

        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Login failed"
            };

        } finally {
            setLoading(false);
        }
    };

    const register = async (full_name, email, password) => {
        setLoading(true);

        try {
            const response = await API.post("/auth/register", {
                full_name,
                email,
                password
            });

            const { token, user } = response.data;

            localStorage.setItem("taskmind_token", token);
            localStorage.setItem("taskmind_user", JSON.stringify(user));

            setUser(user);

            return { success: true };

        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Registration failed"
            };

        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem("taskmind_token");
        localStorage.removeItem("taskmind_user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
