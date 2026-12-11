import { useCallback, useState } from "react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PatientForm from "../components/PatientForm.jsx";
import QueueList from "../components/QueueList.jsx";
import NowServing from "../components/NowServing.jsx";
import usePolling from "../hooks/usePolling.js";
import usePageStyles from "../hooks/usePageStyles.js";
import {
    addPatient,
    callNextPatient,
    getCurrentlyServing,
    getQueue,
    removePatient,
    updatePatient
} from "../api/client.js";
import globalCss from "../styles/global.css?inline";
import intakeCss from "../styles/intake.css?inline";
import responsiveCss from "../styles/responsive.css?inline";

const PAGE_STYLES = [globalCss, intakeCss, responsiveCss];

const SECTIONS = [
    { id: "form", label: "📝 Intake Form", title: "Patient Registration" },
    { id: "queue", label: "⏳ Live Queue", title: "Live Waiting Queue" }
];

// How often the queue is fetched again (the server's waiting bonus also grows every 10 s)
const REFRESH_MS = 10000;

export default function ReceptionistDashboard() {
    usePageStyles(PAGE_STYLES, "admin-body");

    const [activeSection, setActiveSection] = useState("form");
    const [queue, setQueue] = useState([]);
    const [serving, setServing] = useState(null);
    const [editingPatient, setEditingPatient] = useState(null);
    const [loadError, setLoadError] = useState("");
    const [lastUpdated, setLastUpdated] = useState(null);

    // Same order as the HTML version: call the next patient if the doctor is free,
    // then load the sorted queue and "Now Serving" together
    const refreshQueue = useCallback(async () => {
        try {
            await callNextPatient();
            const [waiting, current] = await Promise.all([getQueue(), getCurrentlyServing()]);
            setQueue(waiting);
            setServing(current);
            setLastUpdated(new Date());
            setLoadError("");
        } catch (err) {
            setLoadError(err.message);
        }
    }, []);

    // Real-time queue: useEffect polling every 10 seconds while this page is open
    usePolling(refreshQueue, REFRESH_MS);

    // Add a new patient (POST) or save changes to a waiting one (PUT).
    // Errors are thrown back to PatientForm, which shows them.
    async function handleSave(details) {
        if (editingPatient) {
            await updatePatient(editingPatient.id, details);
            setEditingPatient(null);
            setActiveSection("queue");
        } else {
            await addPatient(details);
        }
        await refreshQueue();
    }

    function handleEdit(patient) {
        setEditingPatient(patient);
        setActiveSection("form");
    }

    function handleCancelEdit() {
        setEditingPatient(null);
        setActiveSection("queue");
    }

    async function handleRemove(patient) {
        const confirmed = window.confirm(`Remove ${patient.name} from the queue? Use this when a patient leaves before being seen.`);
        if (!confirmed) return;

        try {
            await removePatient(patient.id);
        } catch (err) {
            alert(err.message);
        }
        if (editingPatient?.id === patient.id) {
            setEditingPatient(null);
        }
        await refreshQueue();
    }

    const section = SECTIONS.find((s) => s.id === activeSection);

    return (
        <DashboardLayout
            portalName="Receptionist"
            sections={SECTIONS}
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            title={section.title}
            profileLabel="Receptionist"
        >
            {activeSection === "form" && (
                <section className="dashboard-section">
                    {/* A new key when the edited patient changes resets the form's state */}
                    <PatientForm
                        key={editingPatient ? editingPatient.id : "new"}
                        patient={editingPatient}
                        onSave={handleSave}
                        onCancel={handleCancelEdit}
                    />
                </section>
            )}

            {activeSection === "queue" && (
                <section className="dashboard-section">
                    <div style={{ maxWidth: 800, margin: "0 auto", display: "flex", flexDirection: "column", gap: "2rem" }}>

                        {loadError && (
                            <p className="empty-role-msg" style={{ color: "var(--danger)" }}>⚠️ {loadError}</p>
                        )}

                        <div className="workspace-card">
                            <div className="workspace-card-header" style={{ background: "#fee2e2", borderBottom: "1px solid #fca5a5" }}>
                                <span style={{ color: "#b91c1c" }}>🚨 Now Serving</span>
                            </div>
                            <div
                                id="now_serving"
                                style={{ padding: "2rem 1rem", textAlign: "center", background: "#fef2f2", fontWeight: 700, color: "#991b1b", fontSize: "1.2rem" }}
                            >
                                <NowServing patient={serving} />
                            </div>
                        </div>

                        <div className="workspace-card" style={{ display: "flex", flexDirection: "column", maxHeight: "70vh" }}>
                            <div className="workspace-card-header" style={{ borderBottom: "1px solid var(--border)" }}>
                                <span>⏳ Live Waiting Queue</span>
                                {lastUpdated && (
                                    <span style={{ marginLeft: "auto", fontSize: "0.8rem", fontWeight: 500, color: "var(--text-muted)" }}>
                                        Updated {lastUpdated.toLocaleTimeString()} · every 10 s
                                    </span>
                                )}
                            </div>
                            <div className="workspace-card-body" style={{ overflowY: "auto", flex: 1, padding: "1.5rem" }}>
                                <QueueList queue={queue} onEdit={handleEdit} onRemove={handleRemove} />
                            </div>
                        </div>

                    </div>
                </section>
            )}
        </DashboardLayout>
    );
}