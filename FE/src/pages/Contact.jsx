import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { submitComplaint } from "../api/client.js";
import { ROLE_HOME } from "../utils/roles.js";
import usePageStyles from "../hooks/usePageStyles.js";
import globalCss from "../styles/global.css?inline";
import contactCss from "../styles/contact.css?inline";
import loginCss from "../styles/login.css?inline";
import responsiveCss from "../styles/responsive.css?inline";

// contact.html used the login card styles, so login.css is loaded here too
const PAGE_STYLES = [globalCss, loginCss, contactCss, responsiveCss];

// Staff send a complaint or feedback to the admin.
// The sender's name and role come from the login token on the server, not from this form.
export default function Contact() {
    usePageStyles(PAGE_STYLES, "login-body");

    const { user } = useAuth();
    const navigate = useNavigate();
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [sent, setSent] = useState(false);
    const [sending, setSending] = useState(false);

    function goBack() {
        navigate(ROLE_HOME[user.role]);
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (subject.trim() === "" || message.trim() === "") {
            setError("Please fill out all fields.");
            return;
        }

        setError("");
        setSending(true);
        try {
            await submitComplaint(subject.trim(), message.trim());
            setSent(true);
            setSubject("");
            setMessage("");
            setTimeout(goBack, 2000);
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    }

    return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", padding: "2rem" }}>
            <div className="login-card" style={{ width: "100%", maxWidth: 500 }}>
                <div className="login-card-header">
                    <div className="login-avatar">💬</div>
                    <h1>Contact Admin</h1>
                    <p>Submit a complaint or feedback</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="complaintSubject">Subject</label>
                        <input
                            type="text"
                            id="complaintSubject"
                            placeholder="Brief subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />
                    </div>
                    <div className="input-group">
                        <label htmlFor="complaintMessage">Message</label>
                        <textarea
                            id="complaintMessage"
                            rows="5"
                            placeholder="Describe your issue or feedback..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            style={{ width: "100%", padding: "0.8rem", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", fontFamily: "inherit", fontSize: "0.95rem", outline: "none" }}
                        />
                    </div>

                    {error && <p style={{ color: "#dc2626", fontSize: "0.9rem", textAlign: "left", margin: 0 }}>⚠️ {error}</p>}
                    {sent && <p style={{ color: "#059669", fontSize: "0.9rem", textAlign: "left", margin: 0 }}>✅ Complaint submitted successfully!</p>}

                    <button type="submit" disabled={sending} style={{ marginTop: "1rem" }}>
                        {sending ? "Sending..." : "Submit"}
                    </button>
                    <button
                        type="button"
                        onClick={goBack}
                        style={{ marginTop: "0.5rem", width: "100%", background: "transparent", border: "1px solid var(--border-mid)", color: "var(--text)", padding: "0.8rem", borderRadius: "var(--radius-sm)", fontWeight: 600, cursor: "pointer", boxShadow: "none" }}
                    >
                        Cancel & Go Back
                    </button>
                </form>
            </div>
        </div>
    );
}