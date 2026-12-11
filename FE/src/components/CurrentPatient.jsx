import { useState } from "react";

// The patient the doctor is seeing now (left) and their earlier visits (right).
// The parent gives this component key={patient.id}, so the notes box starts empty for each new patient.
export default function CurrentPatient({ patient, history, onComplete }) {
    const [notes, setNotes] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function handleComplete() {
        setSaving(true);
        setError("");
        try {
            await onComplete(notes.trim());
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    const arrival = new Date(patient.arrivalTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return (
        <div className="workspace-grid">

            {/* Left column: active patient */}
            <div className="workspace-card">
                <div className="workspace-card-header">
                    <span>🔴 Currently Serving</span>
                </div>
                <div className="workspace-card-body">
                    <h3>{patient.name}</h3>
                    <div className="patient-meta-grid">
                        <div className="meta-item">
                            <span>Age / Gender</span>
                            <strong>{patient.age} {patient.gender ? patient.gender[0] : ""}</strong>
                        </div>
                        <div className="meta-item">
                            <span>Phone Number</span>
                            <strong>{patient.phone}</strong>
                        </div>
                        <div className="meta-item">
                            <span>Arrival Time</span>
                            <strong>{arrival}</strong>
                        </div>
                        <div className="meta-item">
                            <span>Triage Score</span>
                            <strong style={{ color: "var(--danger)" }}>{patient.triageScore}</strong>
                        </div>
                    </div>

                    <h4 style={{ marginTop: 0, color: "var(--text)", fontSize: "0.9rem", textTransform: "uppercase" }}>Reported Symptoms</h4>
                    <div className="symptoms-tags">
                        {patient.symptoms?.length ? (
                            patient.symptoms.map((symptom) => (
                                <span key={symptom} className="symptom-tag">{symptom}</span>
                            ))
                        ) : (
                            <span className="symptom-tag" style={{ background: "#e5e7eb", color: "#374151" }}>None reported</span>
                        )}
                    </div>

                    <h4 style={{ marginTop: 0, color: "var(--text)", fontSize: "0.9rem", textTransform: "uppercase" }}>Treatment & Notes</h4>
                    <textarea
                        className="treatment-textarea"
                        placeholder="Enter treatment given, medicines prescribed, or clinical notes here..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />

                    {error && <p style={{ color: "#dc2626", fontSize: "0.9rem" }}>⚠️ {error}</p>}

                    <button type="button" style={{ width: "100%", fontSize: "1.1rem" }} disabled={saving} onClick={handleComplete}>
                        {saving ? "Saving..." : "✅ Mark as Treated & Call Next"}
                    </button>
                </div>
            </div>

            {/* Right column: earlier visits of this patient, newest first */}
            <div className="workspace-card">
                <div className="workspace-card-header">
                    <span>📋 Patient History</span>
                </div>
                <div className="workspace-card-body">
                    <div className="history-timeline">
                        {history.length === 0 ? (
                            <p className="empty-role-msg" style={{ padding: "1rem" }}>No previous visits found.</p>
                        ) : (
                            history.map((visit) => (
                                <div key={visit.id} className="history-item">
                                    <div className="date">{new Date(visit.servedTime).toLocaleString()}</div>
                                    <div className="details">
                                        <p><strong>Symptoms:</strong> {visit.symptoms?.length ? visit.symptoms.join(", ") : "None reported"}</p>
                                        <p><strong>Treatment:</strong> {visit.doctorNotes || "—"}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
}