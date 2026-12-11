import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// The sidebar + top bar shared by the receptionist, doctor and admin dashboards.
// `sections` are the sidebar links; the page decides what to show for the active one.
export default function DashboardLayout({
    portalName,
    sections,
    activeSection,
    onSectionChange,
    title,
    profileLabel,
    showContact = true,
    children
}) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout(event) {
        event.preventDefault();
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <div className="dashboard-layout">

            {/* ══ SIDEBAR ══ */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>🏥 NextPatient</h2>
                    <p>{portalName}</p>
                </div>
                <nav className="sidebar-nav">
                    {sections.map((section) => (
                        <a
                            key={section.id}
                            href="#"
                            className={section.id === activeSection ? "active" : ""}
                            onClick={(event) => {
                                event.preventDefault();
                                onSectionChange(section.id);
                            }}
                        >
                            {section.label}
                        </a>
                    ))}
                    {showContact && <Link to="/contact">💬 Contact Admin</Link>}
                    <a href="#" className="logout-btn" onClick={handleLogout}>🚪 Logout</a>
                </nav>
            </aside>

            {/* ══ MAIN CONTENT ══ */}
            <main className="main-content">
                <header className="topbar">
                    <h1 style={{ color: "var(--text)" }}>{title}</h1>
                    <div className="user-profile">{profileLabel}</div>
                </header>
                {children}
            </main>

        </div>
    );
}
