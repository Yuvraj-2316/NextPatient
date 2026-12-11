import { createContext, useContext, useState } from "react";
import { clearSavedUser, getSavedUser, loginUser, saveUser } from "../api/client.js";

// Shares the logged-in user with every component, without passing props through each level
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    // Start from the saved login, so a page refresh keeps the user logged in
    const [user, setUser] = useState(getSavedUser);

    async function login(username, password, rememberMe) {
        const result = await loginUser(username, password);
        const loggedInUser = { ...result.user, token: result.token };
        saveUser(loggedInUser, rememberMe);
        setUser(loggedInUser);
        return loggedInUser;
    }

    function logout() {
        clearSavedUser();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// Any component can call useAuth() to get { user, login, logout }.
// Kept next to the provider on purpose; this only affects hot reload during development.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}