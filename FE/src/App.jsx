import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Contact from "./pages/Contact.jsx";
import ReceptionistDashboard from "./pages/ReceptionistDashboard.jsx";
import DoctorDashboard from "./pages/DoctorDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

// All pages of the app: which URL shows which component
export default function App() {
    return (
        <Routes>
            {/* Public pages */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Staff pages: each needs a login with the right role */}
            <Route
                path="/reception"
                element={
                    <ProtectedRoute role="receptionist">
                        <ReceptionistDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/doctor"
                element={
                    <ProtectedRoute role="doctor">
                        <DoctorDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin"
                element={
                    <ProtectedRoute role="admin">
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/contact"
                element={
                    <ProtectedRoute role={["doctor", "receptionist"]}>
                        <Contact />
                    </ProtectedRoute>
                }
            />

            {/* Any unknown URL → home */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}