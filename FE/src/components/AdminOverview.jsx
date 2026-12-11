import { useCallback, useState } from "react";
import StatCard from "./StatCard.jsx";
import usePolling from "../hooks/usePolling.js";
import { getCurrentlyServing, getTodaysStats, getVisits } from "../api/client.js";

const REFRESH_MS = 10000;

function isToday(timestamp) {
    return new Date(timestamp).toDateString() === new Date().toDateString();
}

// The 5 most common symptoms in today's visits, as [symptom, count] pairs
function topSymptoms(visits) {
    const counts = {};
    visits.forEach((visit) => {
        (visit.symptoms || []).forEach((symptom) => {
            counts[symptom] = (counts[symptom] || 0) + 1;
        });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
}

const tagStyle = {
    background: "#e0e7ff",
    color: "#4338ca",
    padding: "5px 12px",
    borderRadius: 50,
    fontSize: "0.85rem",
    fontWeight: 600
};

// Admin "Overview": today's numbers, who is with the doctor, recent visits, top symptoms.
// Refreshes every 10 seconds like the receptionist queue.
export default function AdminOverview() {
    const [stats, setStats] = useState(null);
    const [serving, setServing] = useState(null);
    const [todaysVisits, setTodaysVisits] = useState([]);
    const [error, setError] = useState("");

    const refresh = useCallback(async () => {
        try {
            const [todayStats, current, visits] = await Promise.all([
                getTodaysStats(),
                getCurrentlyServing(),
                getVisits()
            ]);
            setStats(todayStats);
            setServing(current);
            // The server already sends visits newest first
            setTodaysVisits(visits.filter((visit) => isToday(visit.servedTime)));
            setError("");
        } catch (err) {
            setError(err.message);
        }
    }, []);

    usePolling(refresh, REFRESH_MS);

    const symptoms = topSymptoms(todaysVisits);

    return (
        <>
            <div className="section-header"><h3>Today's Overview</h3></div>
            {error && <p className="empty-role-msg" style={{ color: "var(--danger)", marginBottom: "1rem" }}>⚠️ {error}</p>}

            <div id="statsContainer" className="stats-grid" style={{ marginBottom: "2rem" }}>
                <StatCard icon="✅" iconBackground="#d1fae5" value={stats?.totalServedToday ?? "–"} label="Patients Served Today" />
                <StatCard icon="⏳" iconBackground="#fef9c3" value={stats?.currentlyWaiting ?? "–"} label="Currently Waiting" />
                <StatCard icon="🚨" iconBackground="#fee2e2" value={stats?.emergencyCount ?? "–"} label="Emergency Cases (≥ 60)" valueColor="var(--danger)" />
            </div>

            <div className="dashboard-card" style={{ marginBottom: "2rem" }}>
                <h4>🔴 Now Serving</h4>
                {serving ? (
                    <p style={{ textAlign: "left", margin: 0, color: "var(--text)" }}>
                        <strong>{serving.name}</strong>
                        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginLeft: 8 }}>
                            (Triage: {serving.triageScore})
                        </span>
                    </p>
                ) : (
                    <p className="empty-role-msg" style={{ margin: 0 }}>No patient currently being served.</p>
                )}
            </div>

            <div className="staff-grid">
                <div className="dashboard-card">
                    <h4>🕓 Recent Visits</h4>
                    {todaysVisits.length === 0 ? (
                        <p className="empty-role-msg" style={{ margin: 0 }}>No visits recorded today yet.</p>
                    ) : (
                        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                            {todaysVisits.slice(0, 5).map((visit) => (
                                <li key={visit.id} style={{ display: "flex", justifyContent: "space-between" }}>
                                    <strong>{visit.name}</strong>
                                    <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                                        {new Date(visit.servedTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <div className="dashboard-card">
                    <h4>🦠 Top Symptoms Today</h4>
                    {symptoms.length === 0 ? (
                        <p className="empty-role-msg" style={{ margin: 0 }}>No symptoms recorded today yet.</p>
                    ) : (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                            {symptoms.map(([symptom, count]) => (
                                <span key={symptom} style={tagStyle}>
                                    {symptom}{" "}
                                    <span style={{ background: "rgba(255,255,255,0.6)", padding: "2px 6px", borderRadius: 50, marginLeft: 4, fontSize: "0.75rem" }}>
                                        {count}
                                    </span>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
