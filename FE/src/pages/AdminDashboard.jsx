import { useState } from "react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import AdminOverview from "../components/AdminOverview.jsx";
import PatientLookup from "../components/PatientLookup.jsx";
import AddStaffForm from "../components/AddStaffForm.jsx";
import StaffList from "../components/StaffList.jsx";
import ComplaintsList from "../components/ComplaintsList.jsx";
import usePageStyles from "../hooks/usePageStyles.js";
import globalCss from "../styles/global.css?inline";
import adminCss from "../styles/admin.css?inline";
import responsiveCss from "../styles/responsive.css?inline";

const PAGE_STYLES = [globalCss, adminCss, responsiveCss];

const SECTIONS = [
    { id: "overview", label: "📊 Overview", title: "Overview" },
    { id: "history", label: "🔍 Patient History", title: "Patient History" },
    { id: "addstaff", label: "➕ Add Staff", title: "Add Staff" },
    { id: "staff", label: "👥 Current Staff", title: "Current Staff" },
    { id: "complaints", label: "💬 Complaints", title: "Complaints & Feedback" }
];

// Each section is its own component; only the active one is on screen,
// so it loads its data when it opens (and stops polling when it closes)
export default function AdminDashboard() {
    usePageStyles(PAGE_STYLES, "admin-body");

    const [activeSection, setActiveSection] = useState("overview");
    const section = SECTIONS.find((s) => s.id === activeSection);

    return (
        <DashboardLayout
            portalName="Admin Portal"
            sections={SECTIONS}
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            title={section.title}
            profileLabel="Administrator"
            showContact={false}
        >
            <section className="dashboard-section">
                {activeSection === "overview" && <AdminOverview />}

                {activeSection === "history" && (
                    <>
                        <div className="section-header"><h3>Patient History Lookup</h3></div>
                        <PatientLookup />
                    </>
                )}

                {activeSection === "addstaff" && (
                    <>
                        <div className="section-header"><h3>Add New Staff Member</h3></div>
                        <AddStaffForm />
                    </>
                )}

                {activeSection === "staff" && <StaffList />}

                {activeSection === "complaints" && <ComplaintsList />}
            </section>
        </DashboardLayout>
    );
}