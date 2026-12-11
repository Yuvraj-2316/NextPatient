import { useState } from "react";
import { getPatientHistory, getPatientsByPhone, updateVisitNotes } from "../api/client.js";
import { DURATION_SHORT } from "../utils/triage.js";

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
}

function ageGender(patient) {
    return `${patient.age}${patient.gender ? ` (${patient.gender})` : ""}`;
}

// One past visit. Doctors can edit its notes (PATCH /api/visits/:id).
function VisitHistoryItem({ visit, number, canEditNotes, onSaveNotes }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(visit.doctorNotes || "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const symptomsText = visit.symptoms?.length ? visit.symptoms.join(", ") : "None reported";

    async function handleSave() {
        setSaving(true);
        setError("");
        try {
            await onSaveNotes(visit.id, draft.trim());
            setEditing(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    function handleCancel() {
        setDraft(visit.doctorNotes || "");
        setError("");
        setEditing(false);
    }

    return (
        <div className="lookup-visit">
            <div className="lookup-visit-date">Visit {number} · {new Date(visit.servedTime).toLocaleString()}</div>
            <p>
                <strong>Symptoms:</strong> {symptomsText}{" "}
                <span className="lookup-muted">(Duration: {DURATION_SHORT[visit.duration] || "Unknown"})</span>
            </p>
            <p><strong>Triage score:</strong> {visit.triageScore}</p>

            {!editing && (
                <p><strong>Treatment/Notes:</strong> {visit.doctorNotes || "—"}</p>
            )}

            {canEditNotes && !editing && (
                <button type="button" className="lookup-back-btn" style={{ marginTop: "0.5rem" }} onClick={() => setEditing(true)}>
                    ✏️ Edit notes
                </button>
            )}

            {editing && (
                <div style={{ marginTop: "0.5rem" }}>
                    <textarea
                        className="treatment-textarea"
                        style={{ minHeight: 100 }}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                    />
                    {error && <p style={{ color: "#dc2626", fontSize: "0.9rem" }}>⚠️ {error}</p>}
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button type="button" style={{ width: "auto" }} disabled={saving} onClick={handleSave}>
                            {saving ? "Saving..." : "Save notes"}
                        </button>
                        <button
                            type="button"
                            style={{ width: "auto", background: "transparent", color: "var(--text-mid)", border: "1px solid var(--border-mid)", boxShadow: "none" }}
                            onClick={handleCancel}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Search by phone → one card per patient on that number (a family can share a phone)
// → click a card → that patient's visits, earliest first.
// Used by the doctor (Patient Lookup, can edit notes) and the admin (Patient History, read only).
export default function PatientLookup({ canEditNotes = false }) {
    const [phone, setPhone] = useState("");
    const [searchedPhone, setSearchedPhone] = useState("");
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [visits, setVisits] = useState([]);
    const [message, setMessage] = useState("");

    async function handleSearch() {
        const phoneNumber = phone.trim();
        if (!/^\d{10}$/.test(phoneNumber)) {
            setMessage("Please enter a valid 10-digit phone number");
            return;
        }

        setMessage("Searching...");
        setSelectedPatient(null);
        try {
            const found = await getPatientsByPhone(phoneNumber);
            setSearchedPhone(phoneNumber);
            setPatients(found);
            setMessage(found.length === 0 ? "No records found for this phone number." : "");
        } catch (err) {
            setPatients([]);
            setMessage(err.message);
        }
    }

    async function openHistory(patient) {
        setMessage("Loading history...");
        try {
            const patientVisits = await getPatientHistory(searchedPhone, patient.name);
            setVisits(patientVisits);
            setSelectedPatient(patient);
            setMessage("");
        } catch (err) {
            setMessage(err.message);
        }
    }

    // Replace the edited visit in the list with the server's updated copy
    async function saveNotes(visitId, notes) {
        const updatedVisit = await updateVisitNotes(visitId, notes);
        setVisits((previous) => previous.map((v) => (v.id === visitId ? updatedVisit : v)));
    }

    return (
        <div className="dashboard-card full-width">
            <div className="search-bar-row">
                <input
                    type="text"
                    placeholder="Search by 10-digit phone number..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") handleSearch();
                    }}
                />
                <button type="button" onClick={handleSearch}>Search</button>
            </div>

            <div className="results-grid">
                {message && <p className="empty-role-msg">{message}</p>}

                {!message && !selectedPatient && patients.map((patient) => (
                    <div
                        key={patient.name}
                        className="patientCard lookup-card"
                        tabIndex={0}
                        role="button"
                        onClick={() => openHistory(patient)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") openHistory(patient);
                        }}
                    >
                        <h3>{patient.name}</h3>
                        <p><strong>Age/Gender:</strong> {ageGender(patient)}</p>
                        <p><strong>Visits:</strong> {patient.visitCount}</p>
                        <p><strong>First visit:</strong> {formatDate(patient.firstVisit)}</p>
                        <p><strong>Last visit:</strong> {formatDate(patient.lastVisit)}</p>
                        <p className="lookup-hint">View history →</p>
                    </div>
                ))}

                {!message && selectedPatient && (
                    <div className="lookup-history">
                        <button type="button" className="lookup-back-btn" onClick={() => setSelectedPatient(null)}>
                            ← Back to patients
                        </button>
                        <div className="lookup-history-header">
                            <h3>{selectedPatient.name}</h3>
                            <p>{ageGender(selectedPatient)} · {searchedPhone} · {visits.length} visit(s), earliest first</p>
                        </div>
                        {visits.map((visit, index) => (
                            <VisitHistoryItem
                                key={visit.id}
                                visit={visit}
                                number={index + 1}
                                canEditNotes={canEditNotes}
                                onSaveNotes={saveNotes}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}