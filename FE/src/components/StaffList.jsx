import { useEffect, useState } from "react";
import StaffCard from "./StaffCard.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import { deleteStaff, getUsers, updateStaff } from "../api/client.js";

// Admin "Current Staff": doctors and receptionists side by side
export default function StaffList() {
    const [users, setUsers] = useState([]);
    const [error, setError] = useState("");
    const [confirm, setConfirm] = useState(null);   // the popup currently open, or null
    const [reloadCount, setReloadCount] = useState(0);

    // Load the staff when this section opens, and again whenever reloadCount changes.
    // `active` ignores a late answer if the section was closed before it arrived.
    useEffect(() => {
        let active = true;
        getUsers()
            .then((list) => {
                if (active) {
                    setUsers(list);
                    setError("");
                }
            })
            .catch((err) => {
                if (active) setError(err.message);
            });
        return () => {
            active = false;
        };
    }, [reloadCount]);

    function loadUsers() {
        setReloadCount((count) => count + 1);
    }

    function askSwitchRole(user, newRole) {
        setConfirm({
            title: "Change Role?",
            message: `Make ${user.username} a ${newRole}? They will see the ${newRole} dashboard from their next page load.`,
            confirmLabel: `Yes, make ${newRole}`,
            confirmColor: "var(--primary)",
            action: async () => {
                await updateStaff(user.id, { role: newRole });
                setConfirm(null);
                loadUsers();
            }
        });
    }

    function askDelete(user) {
        setConfirm({
            title: "Delete Staff Member?",
            message: `Permanently delete ${user.username}? This action cannot be undone.`,
            confirmLabel: "Yes, Delete",
            action: async () => {
                await deleteStaff(user.id);
                setConfirm(null);
                loadUsers();
            }
        });
    }

    async function resetPassword(user, newPassword) {
        await updateStaff(user.id, { password: newPassword });
    }

    function renderGroup(role, emptyText) {
        const members = users.filter((user) => user.role === role);
        if (members.length === 0) {
            return <p className="empty-role-msg">{emptyText}</p>;
        }
        return (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                {members.map((user) => (
                    <StaffCard
                        key={user.id}
                        user={user}
                        onSwitchRole={askSwitchRole}
                        onResetPassword={resetPassword}
                        onDelete={askDelete}
                    />
                ))}
            </div>
        );
    }

    return (
        <>
            <div className="section-header"><h3>Current Staff Members</h3></div>
            {error && <p className="empty-role-msg" style={{ color: "var(--danger)", marginBottom: "1rem" }}>⚠️ {error}</p>}

            <div className="staff-grid">
                <div className="dashboard-card">
                    <h4>🩺 Doctors</h4>
                    {renderGroup("doctor", "No doctors added yet.")}
                </div>
                <div className="dashboard-card">
                    <h4>📞 Receptionists</h4>
                    {renderGroup("receptionist", "No receptionists added yet.")}
                </div>
            </div>

            {confirm && (
                <ConfirmModal
                    title={confirm.title}
                    message={confirm.message}
                    confirmLabel={confirm.confirmLabel}
                    confirmColor={confirm.confirmColor}
                    onConfirm={confirm.action}
                    onCancel={() => setConfirm(null)}
                />
            )}
        </>
    );
}