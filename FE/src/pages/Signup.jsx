import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { checkAdminExists, registerAdmin } from "../api/client.js";
import usePageStyles from "../hooks/usePageStyles.js";
import globalCss from "../styles/global.css?inline";
import signupCss from "../styles/signup.css?inline";
import responsiveCss from "../styles/responsive.css?inline";

const PAGE_STYLES = [globalCss, signupCss, responsiveCss];

// Creates the first admin. Once an admin exists, signup is closed (CE2 enforces this too).
export default function Signup() {
    usePageStyles(PAGE_STYLES);

    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [adminExists, setAdminExists] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);

    // Ask CE2 once whether signup is still open, so the page can say so straight away
    useEffect(() => {
        let active = true;
        checkAdminExists()
            .then((exists) => {
                if (active) setAdminExists(exists);
            })
            .catch(() => {
                // If the check fails, the form still works and the server decides
            });
        return () => {
            active = false;
        };
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (username.trim() === "") return setError("Please enter a username");
        if (password === "") return setError("Please enter a password");

        setSaving(true);
        try {
            await registerAdmin(username.trim(), password);
            setSuccess("Admin account created! Redirecting to login...");
            setTimeout(() => navigate("/login"), 1500);
        } catch (err) {
            if (err.status === 403) {
                setAdminExists(true);
            } else {
                setError(err.message);
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <h1>Admin Signup</h1>

            {adminExists && (
                <p style={{ color: "red" }}>
                    An admin account already exists. Please contact your existing admin to create staff accounts, or log in below.
                </p>
            )}

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={adminExists}
                />
                <input
                    type="password"
                    placeholder="Password (at least 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={adminExists}
                />
                {error && <p style={{ color: "#dc2626", margin: 0 }}>⚠️ {error}</p>}
                {success && <p style={{ color: "#059669", margin: 0 }}>✅ {success}</p>}
                <button type="submit" disabled={adminExists || saving}>
                    {saving ? "Creating..." : "Create Admin Account"}
                </button>
            </form>

            <p><Link to="/login">Already have an account? Log in</Link></p>
        </>
    );
}