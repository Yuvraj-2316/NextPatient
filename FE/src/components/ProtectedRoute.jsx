import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLE_HOME } from "../utils/roles.js";

// Shows the page only to the given role (or list of roles).
// Not logged in → login page. Logged in with another role → that role's own page.
// (The server still checks the token and role on every request; this only decides what to show.)
export default function ProtectedRoute({ role, children }) {
    const { user } = useAuth();
    const allowedRoles = Array.isArray(role) ? role : [role];

    if (!user?.token) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        return <Navigate to={ROLE_HOME[user.role]} replace />;
    }

    return children;
}