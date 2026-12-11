import { useEffect, useState } from "react";
import ConfirmModal from "./ConfirmModal.jsx";
import { deleteComplaint, getComplaints } from "../api/client.js";

// Admin "Complaints": messages sent by staff from the Contact page, newest first
export default function ComplaintsList() {
    const [complaints, setComplaints] = useState([]);
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState("");
    const [resolving, setResolving] = useState(null);   // complaint waiting for confirmation
    const [reloadCount, setReloadCount] = useState(0);

    // Load complaints when this section opens, and again whenever reloadCount changes.
    // `active` ignores a late answer if the section was closed before it arrived.
    useEffect(() => {
        let active = true;
        getComplaints()
            .then((list) => {
                if (active) {
                    setComplaints(list);
                    setError("");
                }
            })
            .catch((err) => {
                if (active) setError(err.message);
            })
            .finally(() => {
                if (active) setLoaded(true);
            });
        return () => {
            active = false;
        };
    }, [reloadCount]);

    async function resolveComplaint() {
        await deleteComplaint(resolving.id);
        setResolving(null);
        setReloadCount((count) => count + 1);
    }

    return (
        <>
            <div className="section-header"><h3>Staff Complaints & Feedback</h3></div>
            <div className="dashboard-card full-width">
                <div id="complaintsList" className="results-grid">
                    {error && <p className="empty-role-msg" style={{ color: "var(--danger)" }}>⚠️ {error}</p>}
                    {loaded && !error && complaints.length === 0 && (
                        <p className="empty-role-msg">No complaints or feedback submitted.</p>
                    )}

                    {complaints.map((complaint) => {
                        const isDoctor = complaint.role === "doctor";
                        return (
                            <div key={complaint.id} className="dashboard-card" style={{ marginBottom: "1rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                                    <h4 style={{ margin: 0, textAlign: "left", color: "var(--primary-dark)", border: "none", padding: 0 }}>{complaint.subject}</h4>
                                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                                        {new Date(complaint.timestamp).toLocaleString()}
                                    </span>
                                </div>
                                <p style={{ textAlign: "left", color: "var(--text)", marginBottom: "1rem", whiteSpace: "pre-wrap" }}>{complaint.message}</p>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                        <strong>{complaint.name}</strong>
                                        <span
                                            className="staff-role-badge"
                                            style={{ background: isDoctor ? "#e0f2fe" : "#fef08a", color: isDoctor ? "#0369a1" : "#854d0e", fontSize: "0.7rem", padding: "2px 6px" }}
                                        >
                                            {complaint.role}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setResolving(complaint)}
                                        style={{ background: "none", border: "1px solid #10b981", color: "#10b981", padding: "4px 10px", borderRadius: 4, fontSize: "0.8rem", width: "auto", boxShadow: "none" }}
                                    >
                                        ✅ Mark Resolved
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {resolving && (
                <ConfirmModal
                    title="Mark Complaint as Resolved?"
                    message="It will be permanently removed from this list."
                    confirmLabel="Yes, Resolve"
                    confirmColor="#10b981"
                    onConfirm={resolveComplaint}
                    onCancel={() => setResolving(null)}
                />
            )}
        </>
    );
}