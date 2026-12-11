import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLE_HOME } from "../utils/roles.js";
import usePageStyles from "../hooks/usePageStyles.js";
import globalCss from "../styles/global.css?inline";
import loginCss from "../styles/login.css?inline";
import responsiveCss from "../styles/responsive.css?inline";

const PAGE_STYLES = [globalCss, loginCss, responsiveCss];

export default function Login() {
    usePageStyles(PAGE_STYLES, "login-body");

    const { user, login } = useAuth();
    const navigate = useNavigate();

    // Controlled inputs: React state is the single source of truth for the form
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Already logged in → go straight to your dashboard
    if (user?.token) {
        return <Navigate to={ROLE_HOME[user.role]} replace />;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const loggedInUser = await login(username.trim(), password, rememberMe);
            navigate(ROLE_HOME[loggedInUser.role], { replace: true });
        } catch (err) {
            setError(err.status === 400 || err.status === 401
                ? "Invalid username or password."
                : "Could not reach the server. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-layout">

            {/* ══ LEFT PANEL ══ */}
            <div className="login-panel-left">
                <Link to="/" className="login-brand">NextPatient</Link>
                <div className="login-left-content">
                    <h2>Smart Triage.<br />Better Care.</h2>
                    <p>Patients are prioritised by medical urgency — not by who arrived first. Helping your clinic run fairly and efficiently.</p>
                    <div className="login-features">
                        <div className="login-feature-item">
                            <div className="lf-icon">⚡</div>
                            <div>
                                <strong>Urgency-Based Queue</strong>
                                <span>Critical cases always seen first</span>
                            </div>
                        </div>
                        <div className="login-feature-item">
                            <div className="lf-icon">🔄</div>
                            <div>
                                <strong>Live Auto-Refresh</strong>
                                <span>Queue updates every 10 seconds</span>
                            </div>
                        </div>
                        <div className="login-feature-item">
                            <div className="lf-icon">🔐</div>
                            <div>
                                <strong>Role-Based Access</strong>
                                <span>Admin, Doctor & Receptionist portals</span>
                            </div>
                        </div>
                    </div>
                </div>
                <p className="login-left-footer">⚕️ Non-diagnostic tool for educational use only.</p>
            </div>

            {/* ══ RIGHT PANEL ══ */}
            <div className="login-panel-right">
                <div className="login-card">
                    <div className="login-card-header">
                        <div className="login-avatar">🏥</div>
                        <h1>Staff Login</h1>
                        <p>Enter your credentials to access your portal</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="loginUsername">Username</label>
                            <input
                                type="text"
                                id="loginUsername"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="loginPassword">Password</label>
                            <input
                                type="password"
                                id="loginPassword"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "-0.5rem", marginBottom: "1.5rem", justifyContent: "flex-start" }}>
                            <input
                                type="checkbox"
                                id="rememberMe"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                style={{ width: "auto", margin: 0, cursor: "pointer" }}
                            />
                            <label htmlFor="rememberMe" style={{ fontSize: "0.9rem", color: "var(--text-muted)", cursor: "pointer", marginBottom: 0, fontWeight: 500 }}>
                                Remember Me
                            </label>
                        </div>

                        {error && (
                            <p style={{ color: "#dc2626", fontSize: "0.9rem", textAlign: "left", margin: 0, marginBottom: "1rem" }}>
                                ⚠️ {error}
                            </p>
                        )}

                        <button type="submit" disabled={loading}>
                            {loading ? "Logging in..." : "Log In"}
                        </button>
                    </form>
                </div>
            </div>

        </div>
    );
}