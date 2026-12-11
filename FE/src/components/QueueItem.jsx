import { EMERGENCY_SCORE, minutesAgoText, urgencyLabel } from "../utils/triage.js";

// One card in the live queue. effectiveScore comes from CE2 (triage score + waiting bonus).
export default function QueueItem({ patient, rank, onEdit, onRemove }) {
    const effectiveScore = patient.effectiveScore ?? patient.triageScore;
    const isEmergency = effectiveScore >= EMERGENCY_SCORE;

    return (
        <div className={isEmergency ? "modern-queue-item emergency-bg" : "modern-queue-item"}>
            <div className="mq-rank">{rank}</div>
            <div className="mq-info">
                <strong>{patient.name}</strong>
                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginLeft: 6 }}>
                    {patient.age}{patient.gender ? patient.gender[0] : ""}
                </span>
                <br />
                <span>Waiting: {minutesAgoText(patient.arrivalTime)}</span>
            </div>
            <div className="mq-side">
                <span className={`mq-score ${isEmergency ? "danger" : ""}`}>
                    {urgencyLabel(effectiveScore)}
                    {effectiveScore > patient.triageScore ? " ⬆️" : ""}
                </span>
                <div className="mq-actions">
                    <button
                        type="button"
                        className="mq-action-btn"
                        title={`Edit ${patient.name}`}
                        aria-label={`Edit ${patient.name}`}
                        onClick={() => onEdit(patient)}
                    >
                        ✏️
                    </button>
                    <button
                        type="button"
                        className="mq-action-btn"
                        title={`Remove ${patient.name}`}
                        aria-label={`Remove ${patient.name}`}
                        onClick={() => onRemove(patient)}
                    >
                        🗑️
                    </button>
                </div>
            </div>
        </div>
    );
}