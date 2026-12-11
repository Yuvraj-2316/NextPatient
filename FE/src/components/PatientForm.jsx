import { useState } from "react";
import { DURATIONS, GENDERS, SYMPTOMS } from "../utils/triage.js";

const EMPTY_FORM = {
    name: "",
    age: "",
    phone: "",
    gender: "",
    pain: 1,
    breathing: 1,
    symptoms: [],
    duration: "acute"
};

// Turns a patient from the API into form values (or an empty form for a new patient)
function toFormValues(patient) {
    if (!patient) return EMPTY_FORM;
    return {
        name: patient.name,
        age: String(patient.age),
        phone: patient.phone,
        gender: patient.gender,
        pain: patient.pain,
        breathing: patient.breathing,
        symptoms: patient.symptoms || [],
        duration: patient.duration
    };
}

// Controlled form: every input's value comes from React state, and every change updates it.
// `patient` = the waiting patient being edited, or null to add a new one.
export default function PatientForm({ patient, onSave, onCancel }) {
    const [form, setForm] = useState(() => toFormValues(patient));
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const isEditing = Boolean(patient);

    function updateField(field, value) {
        setForm((previous) => ({ ...previous, [field]: value }));
    }

    function toggleSymptom(symptom) {
        setForm((previous) => ({
            ...previous,
            symptoms: previous.symptoms.includes(symptom)
                ? previous.symptoms.filter((s) => s !== symptom)
                : [...previous.symptoms, symptom]
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        // Same checks as the HTML version; CE2 checks them again on the server
        const age = parseInt(form.age, 10);
        if (form.name.trim() === "") return setError("Please enter patient name");
        if (isNaN(age) || age <= 0 || age > 120) return setError("Please enter a valid age (1–120)");
        if (!/^\d{10}$/.test(form.phone.trim())) return setError("Please enter a valid 10-digit phone number");
        if (!form.gender) return setError("Please select a gender");

        setError("");
        setSaving(true);
        try {
            // The server calculates the triage score from these details
            await onSave({
                name: form.name.trim(),
                age: age,
                phone: form.phone.trim(),
                gender: form.gender,
                pain: Number(form.pain),
                breathing: Number(form.breathing),
                symptoms: form.symptoms,
                duration: form.duration
            });
            if (!isEditing) setForm(EMPTY_FORM);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="workspace-card" style={{ maxWidth: 800, margin: "0 auto" }}>
            <div className="workspace-card-header">
                <span>{isEditing ? `✏️ Editing ${patient.name}` : "📋 New Patient Details"}</span>
            </div>
            <div className="workspace-card-body">
                <form className="intake-form" onSubmit={handleSubmit}>

                    <div className="form-section-title">Personal Information</div>
                    <div className="form-row-grid">
                        <div className="input-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                placeholder="Ajay Sharma"
                                value={form.name}
                                onChange={(e) => updateField("name", e.target.value)}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="age">Age</label>
                            <input
                                type="number"
                                id="age"
                                placeholder="35"
                                min="1"
                                max="120"
                                value={form.age}
                                onChange={(e) => updateField("age", e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="form-row-grid">
                        <div className="input-group">
                            <label htmlFor="phone">Phone Number (10 Digits)</label>
                            <input
                                type="tel"
                                id="phone"
                                placeholder="1234567890"
                                value={form.phone}
                                onChange={(e) => updateField("phone", e.target.value)}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="gender">Gender</label>
                            <select
                                id="gender"
                                className="styled-select"
                                value={form.gender}
                                onChange={(e) => updateField("gender", e.target.value)}
                            >
                                <option value="" disabled>Select Gender</option>
                                {GENDERS.map((gender) => (
                                    <option key={gender} value={gender}>{gender}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-section-title" style={{ marginTop: "1.5rem" }}>Vitals & Duration</div>
                    <div className="form-row-grid">
                        <div className="input-group">
                            <label htmlFor="pain">
                                Pain Severity: <span style={{ color: "var(--primary)", fontWeight: 700 }}>{form.pain}</span>/5
                            </label>
                            <input
                                type="range"
                                id="pain"
                                className="styled-slider"
                                min="1"
                                max="5"
                                value={form.pain}
                                onChange={(e) => updateField("pain", Number(e.target.value))}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="breathing">
                                Breathing Diff: <span style={{ color: "var(--primary)", fontWeight: 700 }}>{form.breathing}</span>/5
                            </label>
                            <input
                                type="range"
                                id="breathing"
                                className="styled-slider"
                                min="1"
                                max="5"
                                value={form.breathing}
                                onChange={(e) => updateField("breathing", Number(e.target.value))}
                            />
                        </div>
                    </div>
                    <div className="input-group" style={{ marginTop: "0.5rem" }}>
                        <label htmlFor="duration">Symptom Duration</label>
                        <select
                            id="duration"
                            className="styled-select"
                            value={form.duration}
                            onChange={(e) => updateField("duration", e.target.value)}
                        >
                            {DURATIONS.map((duration) => (
                                <option key={duration.value} value={duration.value}>{duration.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-section-title" style={{ marginTop: "1.5rem" }}>Reported Symptoms</div>
                    <div className="symptom-grid">
                        {SYMPTOMS.map((symptom) => (
                            <label key={symptom.value} className="symptom-checkbox-card">
                                <input
                                    type="checkbox"
                                    checked={form.symptoms.includes(symptom.value)}
                                    onChange={() => toggleSymptom(symptom.value)}
                                />
                                <span className="sc-content">{symptom.label}</span>
                            </label>
                        ))}
                    </div>

                    {error && (
                        <p style={{ color: "#dc2626", fontSize: "0.9rem", textAlign: "left", margin: "1rem 0 0" }}>
                            ⚠️ {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="submit-intake-btn"
                        disabled={saving}
                        style={{ marginTop: "2rem", width: "100%", fontSize: "1.1rem", padding: "1rem" }}
                    >
                        {saving ? "Saving..." : isEditing ? "Save Changes ✅" : "Add Patient to Queue ➡️"}
                    </button>
                    {isEditing && (
                        <button type="button" className="cancel-edit-btn" onClick={onCancel}>
                            Cancel Editing
                        </button>
                    )}

                </form>
            </div>
        </div>
    );
}