import { useState } from "react";
import { createStaff } from "../api/client.js";

// Admin creates a doctor or receptionist account (POST /api/users).
// CE2 hashes the password and rejects duplicate usernames (409) and short passwords (400).
export default function AddStaffForm() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("doctor");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleAdd() {
        setError("");
        setSuccess("");

        if (username.trim() === "") return setError("Please enter a username");
        if (password === "") return setError("Please enter a password");

        setSaving(true);
        try {
            await createStaff(username.trim(), password, role);
            setSuccess(`✅ ${username.trim()} was added as a ${role}.`);
            setUsername("");
            setPassword("");
        } catch (err) {
            // Inputs are kept so the admin can fix the mistake
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    function submitOnEnter(event) {
        if (event.key === "Enter") handleAdd();
    }

    return (
        <div id="add_staff" className="dashboard-card" style={{ maxWidth: 500 }}>
            <h4>➕ New Staff Account</h4>
            <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={submitOnEnter}
            />
            <input
                type="password"
                placeholder="Password (at least 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={submitOnEnter}
            />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="doctor">🩺 Doctor</option>
                <option value="receptionist">📞 Receptionist</option>
            </select>
            <button type="button" onClick={handleAdd} disabled={saving}>
                {saving ? "Adding..." : "Add Staff Member"}
            </button>
            {error && <p style={{ color: "#dc2626", fontSize: "0.9rem", textAlign: "left", margin: 0 }}>⚠️ {error}</p>}
            {success && <p style={{ color: "#059669", fontSize: "0.9rem", textAlign: "left", margin: 0 }}>{success}</p>}
        </div>
    );
}
