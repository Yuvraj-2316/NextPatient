// Every call to the CE2 backend goes through this file.
// The API address comes from .env.development (localhost) or .env.production (Render).
const API_BASE = import.meta.env.VITE_API_URL;
const STORAGE_KEY = "loggedInUser";

// ===== Saved login (user + token) =====

export function getSavedUser() {
    const saved = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
}

// "Remember me" keeps the login after the browser closes (localStorage);
// otherwise it lasts until the tab closes (sessionStorage)
export function saveUser(user, rememberMe) {
    clearSavedUser();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearSavedUser() {
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
}

// ===== Request helper =====

// Routes anyone can call without logging in
function isPublicPath(path) {
    return path.startsWith("/auth/") || path === "/users/admin-exists";
}

// The session is over: clear the login and reload on the login page.
// The returned promise never settles, so the page's code simply stops.
function redirectToLogin() {
    clearSavedUser();
    window.location.assign("/login");
    return new Promise(() => {});
}

// Sends JSON plus the login token, reads JSON, and throws an Error
// with the server's message when the status is not 2xx
async function apiRequest(path, { method = "GET", body } = {}) {
    const token = getSavedUser()?.token;

    if (!token && !isPublicPath(path)) {
        return redirectToLogin();
    }

    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: "no-store"
    });

    let data = null;
    try {
        data = await response.json();
    } catch {
        // Response had no JSON body
    }

    // 401 on a protected route = token missing, expired or account removed.
    // On /auth/login a 401 just means a wrong password, so the page shows it.
    if (response.status === 401 && !isPublicPath(path)) {
        return redirectToLogin();
    }

    if (!response.ok) {
        const error = new Error(data?.message || `Request failed (${response.status})`);
        error.status = response.status;
        throw error;
    }

    return data;
}

// ===== Auth & users =====

export function loginUser(username, password) {
    return apiRequest("/auth/login", { method: "POST", body: { username, password } });
}

export async function checkAdminExists() {
    const data = await apiRequest("/users/admin-exists");
    return data.adminExists;
}

export function registerAdmin(username, password) {
    return apiRequest("/auth/register-admin", { method: "POST", body: { username, password } });
}

export function getUsers() {
    return apiRequest("/users");
}

export function createStaff(username, password, role) {
    return apiRequest("/users", { method: "POST", body: { username, password, role } });
}

// changes = { role } and/or { password }
export function updateStaff(userId, changes) {
    return apiRequest(`/users/${userId}`, { method: "PATCH", body: changes });
}

export function deleteStaff(userId) {
    return apiRequest(`/users/${userId}`, { method: "DELETE" });
}

// ===== Queue =====

// Waiting patients, already sorted by priority on the server
export function getQueue() {
    return apiRequest("/queue");
}

// The server calculates the triage score
export function addPatient(patientDetails) {
    return apiRequest("/queue", { method: "POST", body: patientDetails });
}

export function updatePatient(patientId, patientDetails) {
    return apiRequest(`/queue/${patientId}`, { method: "PUT", body: patientDetails });
}

export function removePatient(patientId) {
    return apiRequest(`/queue/${patientId}`, { method: "DELETE" });
}

// Calls the highest-priority patient if nobody is being served
export function callNextPatient() {
    return apiRequest("/queue/next", { method: "POST" });
}

// ===== Serving =====

export async function getCurrentlyServing() {
    const data = await apiRequest("/serving");
    return data.patient;
}

export function completeCurrentVisit(doctorNotes) {
    return apiRequest("/serving/complete", { method: "POST", body: { doctorNotes } });
}

// ===== Visits & stats =====

export function getVisits() {
    return apiRequest("/visits");
}

// One entry per patient on this phone number (family members can share a number)
export function getPatientsByPhone(phone) {
    return apiRequest(`/visits/patients?phone=${encodeURIComponent(phone)}`);
}

// One patient's visits, earliest first
export function getPatientHistory(phone, name) {
    return apiRequest(`/visits?phone=${encodeURIComponent(phone)}&name=${encodeURIComponent(name)}&order=asc`);
}

// tzOffset lets the server count "today" in the user's timezone
export function getTodaysStats() {
    return apiRequest(`/visits/stats?tzOffset=${new Date().getTimezoneOffset()}`);
}

export function updateVisitNotes(visitId, doctorNotes) {
    return apiRequest(`/visits/${visitId}`, { method: "PATCH", body: { doctorNotes } });
}

// ===== Complaints =====

export function getComplaints() {
    return apiRequest("/complaints");
}

export function submitComplaint(subject, message) {
    return apiRequest("/complaints", { method: "POST", body: { subject, message } });
}

export function deleteComplaint(complaintId) {
    return apiRequest(`/complaints/${complaintId}`, { method: "DELETE" });
}