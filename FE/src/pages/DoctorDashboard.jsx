import { useCallback, useState } from "react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import CurrentPatient from "../components/CurrentPatient.jsx";
import ClinicSummary from "../components/ClinicSummary.jsx";
import PatientLookup from "../components/PatientLookup.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import usePolling from "../hooks/usePolling.js";
import usePageStyles from "../hooks/usePageStyles.js";
import {
    callNextPatient,
    completeCurrentVisit,
    getCurrentlyServing,
    getPatientHistory,
    getTodaysStats
} from "../api/client.js";
import globalCss from "../styles/global.css?inline";
import doctorCss from "../styles/doctor.css?inline";
import responsiveCss from "../styles/responsive.css?inline";

const PAGE_STYLES = [globalCss, doctorCss, responsiveCss];

const SECTIONS = [
    { id: "workstation", label: "🩺 Workstation", title: "Workstation" },
    { id: "lookup", label: "🔍 Patient Lookup", title: "Patient Lookup" }
];

const REFRESH_MS = 10000;

export default function DoctorDashboard() {
    usePageStyles(PAGE_STYLES, "doctor-body admin-body");

    const { user } = useAuth();
    const [activeSection, setActiveSection] = useState("workstation");
    const [serving, setServing] = useState(null);
    const [history, setHistory] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    // Call the next patient if nobody is being served, then load either that patient
    // with their past visits, or today's summary when the queue is empty
    const refreshWorkstation = useCallback(async () => {
        try {
            await callNextPatient();
            const current = await getCurrentlyServing();

            if (current) {
                const visits = await getPatientHistory(current.phone, current.name);
                setHistory([...visits].sort((a, b) => b.servedTime - a.servedTime));
                setStats(null);
            } else {
                setStats(await getTodaysStats());
                setHistory([]);
            }
            setServing(current);
            setLoadError("");
        } catch (err) {
            setLoadError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    // A new patient appears on its own when the receptionist adds one
    usePolling(refreshWorkstation, REFRESH_MS);

    // Save notes and finish the visit, then the refresh calls the next patient.
    // Errors are thrown back to CurrentPatient, which shows them.
    async function handleComplete(doctorNotes) {
        await completeCurrentVisit(doctorNotes);
        await refreshWorkstation();
    }

    const doctorName = `Dr. ${user.username.charAt(0).toUpperCase()}${user.username.slice(1)}`;
    const section = SECTIONS.find((s) => s.id === activeSection);

    return (
        <DashboardLayout
            portalName="Doctor Portal"
            sections={SECTIONS}
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            title={section.title}
            profileLabel={doctorName}
        >
            {activeSection === "workstation" && (
                <section className="dashboard-section doctor-workspace">
                    {loadError && <p className="empty-role-msg" style={{ color: "var(--danger)" }}>⚠️ {loadError}</p>}
                    {loading && <p className="empty-role-msg">Loading...</p>}

                    {!loading && serving && (
                        <CurrentPatient
                            key={serving.id}
                            patient={serving}
                            history={history}
                            onComplete={handleComplete}
                        />
                    )}
                    {!loading && !serving && <ClinicSummary stats={stats} />}
                </section>
            )}

            {activeSection === "lookup" && (
                <section className="dashboard-section doctor-workspace">
                    <PatientLookup canEditNotes />
                </section>
            )}
        </DashboardLayout>
    );
}