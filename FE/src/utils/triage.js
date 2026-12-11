// Options shown in the patient form. The values match what CE2 accepts.
// The triage SCORE is never calculated here: the server does that (anti-cheat).
export const SYMPTOMS = [
    { value: "Fever", label: "🌡️ Fever" },
    { value: "Fainting / Loss of Consciousness", label: "😵 Fainting" },
    { value: "Chest Pain", label: "💔 Chest Pain" },
    { value: "Severe Bleeding", label: "🩸 Bleeding" },
    { value: "Vomiting", label: "🤢 Vomiting" },
    { value: "Dizziness", label: "🌀 Dizziness" }
];

export const DURATIONS = [
    { value: "acute", label: "Acute (Under 24 hours)" },
    { value: "short_term", label: "Short-term (1-3 days)" },
    { value: "medium_term", label: "Medium-term (4-7 days)" },
    { value: "chronic", label: "Chronic (More than a week)" }
];

// Short labels for showing a visit's duration in history views
export const DURATION_SHORT = {
    acute: "Under 24 hours",
    short_term: "1-3 days",
    medium_term: "4-7 days",
    chronic: "More than a week"
};

export const GENDERS = ["Male", "Female", "Other"];

// Scores at or above this count as emergencies (same threshold as CE2)
export const EMERGENCY_SCORE = 60;

export function urgencyLabel(score) {
    if (score >= 80) return "Critical";
    if (score >= 60) return "Urgent";
    if (score >= 40) return "Moderate";
    return "Standard";
}

// Short text for how long ago something happened, e.g. "Just arrived" or "5 min ago"
export function minutesAgoText(timestamp) {
    const minutes = Math.floor((Date.now() - timestamp) / 60000);
    return minutes < 1 ? "Just arrived" : `${minutes} min ago`;
}