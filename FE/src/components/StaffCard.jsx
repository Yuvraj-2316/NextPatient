import { useState } from "react";

const ROLE_STYLE = {
    doctor: { icon: "🩺", bg: "#e0f2fe", color: "#0369a1" },
    receptionist: { icon: "📞", bg: "#fef08a", color: "#854d0e" }
};

const smallInputStyle = { flex: 1, padding: "0.5rem 0.8rem", fontSize: "0.9rem" };
const smallButtonStyle = { width: "auto", padding: "0.5rem 0.9rem", fontSize: "0.85rem" };

// One staff member with actions: switch role (PATCH), reset password (PATCH), delete.
// The parent does the API calls and reloads the list; this component only collects input.
export default function StaffCard({ user, onSwitchRole, onResetPassword, onDelete }) {
    const [resetting, setResetting] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const style = ROLE_STYLE[user.role];
    const otherRole = user.role === "doctor" ? "receptionist" : "doctor";

    async function handleSavePassword() {
        setSaving(true);
        setError("");
        try {
            await onResetPassword(user, newPassword);
            setResetting(false);
            setNewPassword("");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="staff-member-card" style={{ flexWrap: "wrap" }}>
            <div className="staff-avatar" style={{ background: style.bg, color: style.color }}>{style.icon}</div>
            <div className="staff-info">
                <strong>{user.username}</strong>
                <span className="staff-role-badge" style={{ background: style.bg, color: style.color }}>{user.role}</span>
            </div>

            <div style={{ marginLeft: "auto", display: "flex" }}>
                <button type="button" className="delete-staff-btn" title={`Make ${otherRole}`} aria-label={`Make ${user.username} a ${otherRole}`} onClick={() => onSwitchRole(user, otherRole)}>🔄</button>
                <button type="button" className="delete-staff-btn" title="Reset password" aria-label={`Reset password for ${user.username}`} onClick={() => setResetting(true)}>🔑</button>
                <button type="button" className="delete-staff-btn" title="Delete staff" aria-label={`Delete ${user.username}`} onClick={() => onDelete(user)}>🗑️</button>
            </div>

            {resetting && (
                <div style={{ width: "100%", display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.5rem" }}>
                    <input
                        type="password"
                        placeholder="New password (6+ characters)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        style={smallInputStyle}
                    />
                    <button type="button" style={smallButtonStyle} disabled={saving} onClick={handleSavePassword}>
                        {saving ? "..." : "Save"}
                    </button>
                    <button
                        type="button"
                        style={{ ...smallButtonStyle, background: "transparent", color: "var(--text-mid)", border: "1px solid var(--border-mid)", boxShadow: "none" }}
                        onClick={() => { setResetting(false); setNewPassword(""); setError(""); }}
                    >
                        Cancel
                    </button>
                </div>
            )}
            {error && <p style={{ width: "100%", color: "#dc2626", fontSize: "0.85rem", textAlign: "left", margin: "0.4rem 0 0" }}>⚠️ {error}</p>}
        </div>
    );
}