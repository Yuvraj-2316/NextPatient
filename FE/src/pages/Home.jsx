import { Link } from "react-router-dom";
import usePageStyles from "../hooks/usePageStyles.js";
import indexCss from "../styles/index.css?inline";

// The home page used only index.css in the HTML version, so it loads only that here
const PAGE_STYLES = [indexCss];

const PREVIEW_QUEUE = [
    { rank: 1, title: "Chest Pain + Fainting", detail: "Acute · High severity", label: "Critical" },
    { rank: 2, title: "Severe Bleeding", detail: "Short-term · Moderate", label: "Urgent" },
    { rank: 3, title: "Fever + Vomiting", detail: "Chronic · Low severity", label: "Standard" }
];

const STATS = [
    { number: "3", label: "Staff Roles" },
    { number: "6+", label: "Symptom Factors" },
    { number: "100%", label: "Urgency-Based" },
    { number: "Live", label: "Real-Time Queue" }
];

const STEPS = [
    { num: "01", icon: "📋", title: "Patient Registers", text: "Receptionist fills in the patient's name, symptoms, pain severity, breathing difficulty, and duration." },
    { num: "02", icon: "⚡", title: "Score Calculated", text: "An urgency score is instantly computed. Critical symptoms like chest pain or severe bleeding are prioritised." },
    { num: "03", icon: "🩺", title: "Doctor Consults", text: "The highest-priority patient is called. Doctor reviews today's symptoms plus full past visit history." },
    { num: "04", icon: "✅", title: "Visit Recorded", text: "Doctor adds treatment notes and finishes the visit. Record is saved. Next patient is auto-called." }
];

const FEATURES = [
    { icon: "📋", bg: "#d1fae5", color: "#059669", title: "Smart Intake Form", text: "Log symptoms, pain level (1–5), breathing difficulty (1–5), and duration in one clean, fast interface." },
    { icon: "⚡", bg: "#fef9c3", color: "#ca8a04", title: "Auto Triage Scoring", text: "Each patient gets an urgency score computed instantly. Emergency cases are automatically pushed to the top." },
    { icon: "🔄", bg: "#ede9fe", color: "#7c3aed", title: "Anti-Starvation Queue", text: "Patients waiting too long receive automatic priority boosts so no one is ever left behind in the queue." },
    { icon: "🩺", bg: "#fee2e2", color: "#dc2626", title: "Doctor's Full View", text: "Doctors see today's symptoms, full past visit history, and write treatment notes — all in one place." },
    { icon: "📊", bg: "#d1fae5", color: "#059669", title: "Admin Dashboard", text: "Live stats, patient history search by phone number, and complete staff account management." },
    { icon: "🔐", bg: "#e0f2fe", color: "#0284c7", title: "Role-Based Access", text: "Admin, Doctor, and Receptionist each have separate, secure dashboards with only what they need." }
];

const ROLES = [
    { icon: "📞", color: "#059669", title: "Receptionist", text: "Registers arriving patients, fills in symptoms and vitals, and monitors the live priority queue in real time." },
    { icon: "🩺", color: "#7c3aed", title: "Doctor", text: "Views the current patient's full profile, checks past visit history, records diagnosis notes, and marks the visit as complete." },
    { icon: "🔧", color: "#ca8a04", title: "Administrator", text: "Oversees clinic stats, searches patient records by phone, and manages all staff accounts from one dashboard." }
];

const CONTACT_POINTS = ["📍 Campus Clinic & Hospital Use", "🕐 Real-Time Queue Updates", "🔒 Secure Role-Based Login"];

export default function Home() {
    usePageStyles(PAGE_STYLES);

    return (
        <>
            {/* ══ NAVBAR ══ */}
            <header className="navbar">
                <div className="nav-brand">Next<span>Patient</span></div>
                <nav className="nav-links">
                    <a href="#features">Features</a>
                    <a href="#steps">How It Works</a>
                    <a href="#roles">Our Roles</a>
                    <Link to="/contact">Contact</Link>
                    <Link to="/login" className="nav-cta">Staff Login →</Link>
                </nav>
            </header>

            {/* ══ HERO ══ */}
            <section className="hero">
                <div className="hero-content">
                    <div className="hero-badge">🏥 Smart Medical Triage System</div>
                    <h1 className="hero-title">
                        Seen By <span className="highlight">Urgency</span>,<br />Not Waiting Time.
                    </h1>
                    <p className="hero-desc">
                        NextPatient is a priority-based triage management system for campus clinics and hospital front desks.
                        Patients are seen in order of medical urgency — helping staff manage waiting rooms fairly and efficiently.
                    </p>
                    <div className="hero-buttons">
                        <Link to="/login" className="btn-primary">🔐 Staff Login</Link>
                        <a href="#steps" className="btn-outline">See How It Works</a>
                    </div>
                    <div className="hero-disclaimer">
                        ⚕️ Educational, non-diagnostic tool. Does not replace professional medical judgment.
                        In a medical emergency, call emergency services immediately.
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="float-badge b1"><div className="dot"></div>Queue Updated Live</div>
                    <div className="float-badge b2"><div className="dot"></div>3 Staff Roles Supported</div>

                    <div className="hero-card-main">
                        <div className="card-label">🩺 Current Queue — Priority Order</div>
                        <div className="triage-preview-list">
                            {PREVIEW_QUEUE.map((item) => (
                                <div key={item.rank} className="triage-item">
                                    <div className={`triage-rank rank-${item.rank}`}>{item.rank}</div>
                                    <div className="triage-info">
                                        <strong>{item.title}</strong>
                                        <span>{item.detail}</span>
                                    </div>
                                    <div className="triage-score">{item.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ══ STATS STRIP ══ */}
            <div className="stats-strip">
                {STATS.map((stat, index) => (
                    <div key={stat.label} style={{ display: "contents" }}>
                        {index > 0 && <div className="stat-divider"></div>}
                        <div className="stat-item">
                            <span className="stat-number">{stat.number}</span>
                            <span className="stat-label">{stat.label}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* ══ HOW IT WORKS ══ */}
            <section className="section" id="steps">
                <div className="section-header">
                    <div className="section-tag">⚙️ Workflow</div>
                    <h2 className="section-title">How It Works</h2>
                    <p className="section-sub">From patient arrival to treated and recorded — a seamless four-step process.</p>
                </div>
                <div className="steps-row">
                    {STEPS.map((step) => (
                        <div key={step.num} className="step-card">
                            <div className="step-num">{step.num}</div>
                            <div className="step-icon">{step.icon}</div>
                            <h3>{step.title}</h3>
                            <p>{step.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ══ FEATURES ══ */}
            <section className="section alt" id="features">
                <div className="section-header">
                    <div className="section-tag">✨ Features</div>
                    <h2 className="section-title">Everything Your Clinic Needs</h2>
                    <p className="section-sub">Built to handle real hospital workflows with simplicity and intelligence.</p>
                </div>
                <div className="features-grid">
                    {FEATURES.map((feature) => (
                        <div key={feature.title} className="feature-card">
                            <div className="feature-icon-box" style={{ background: feature.bg, color: feature.color }}>{feature.icon}</div>
                            <h3>{feature.title}</h3>
                            <p>{feature.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ══ ROLES ══ */}
            <section className="section" id="roles">
                <div className="section-header">
                    <div className="section-tag">👥 Staff Roles</div>
                    <h2 className="section-title">Built for Every Team Member</h2>
                    <p className="section-sub">Three dedicated portals — each tailored to the exact needs of that role.</p>
                </div>
                <div className="about-grid">
                    {ROLES.map((role) => (
                        <div key={role.title} className="role-card" style={{ borderTopColor: role.color }}>
                            <div className="role-icon">{role.icon}</div>
                            <h3>{role.title}</h3>
                            <p>{role.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ══ CTA / CONTACT ══ */}
            <section className="cta-section" id="contact">
                <h2>Ready to Manage Your Clinic Smarter?</h2>
                <p>Log in with your staff credentials to access your personalised portal — admin, doctor, or receptionist.</p>
                <div className="quick-contact-grid">
                    {CONTACT_POINTS.map((point) => (
                        <div key={point} className="contact-item">{point}</div>
                    ))}
                </div>
                <Link to="/login" className="btn-white">🔐 Staff Login →</Link>
            </section>

            {/* ══ FOOTER ══ */}
            <footer className="footer">
                <div>
                    <div className="footer-brand">NextPatient</div>
                    <p style={{ marginTop: "0.3rem" }}>Smart Triage Management System</p>
                </div>
                <div className="footer-note">
                    ⚕️ This is an educational, non-diagnostic tool and does not replace professional medical judgment.
                    In a medical emergency, call emergency services immediately.
                </div>
            </footer>
        </>
    );
}