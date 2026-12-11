// One number on the admin overview, e.g. "Patients Served Today"
export default function StatCard({ icon, iconBackground, value, label, valueColor }) {
    return (
        <div className="stat-card">
            <div className="stat-icon" style={{ background: iconBackground }}>{icon}</div>
            <div className="stat-details">
                <h3 style={valueColor ? { color: valueColor } : undefined}>{value}</h3>
                <p>{label}</p>
            </div>
        </div>
    );
}
