// Shown to the doctor when nobody is waiting: today's numbers from GET /api/visits/stats
export default function ClinicSummary({ stats }) {
    return (
        <div className="doctor-empty" style={{ height: "auto", marginTop: "4rem" }}>
            <div className="doctor-empty-icon" style={{ fontSize: "3rem", marginBottom: 0 }}>🏥</div>
            <h2 style={{ marginBottom: "2rem" }}>No Patients Waiting</h2>

            <div className="dashboard-card" style={{ width: "100%", maxWidth: 600, textAlign: "left" }}>
                <div className="workspace-card-header" style={{ justifyContent: "center" }}>
                    <span>📊 Today's Clinic Summary</span>
                </div>
                <div className="workspace-card-body">
                    <div className="patient-meta-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", marginBottom: 0 }}>
                        <div className="meta-item" style={{ textAlign: "center" }}>
                            <span>Total Served</span>
                            <strong style={{ fontSize: "1.5rem" }}>{stats?.totalServedToday ?? "–"}</strong>
                        </div>
                        <div className="meta-item" style={{ textAlign: "center" }}>
                            <span>In Queue</span>
                            <strong style={{ fontSize: "1.5rem" }}>{stats?.currentlyWaiting ?? "–"}</strong>
                        </div>
                        <div className="meta-item" style={{ textAlign: "center" }}>
                            <span>Emergencies</span>
                            <strong style={{ fontSize: "1.5rem", color: "var(--danger)" }}>{stats?.emergencyCount ?? "–"}</strong>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}