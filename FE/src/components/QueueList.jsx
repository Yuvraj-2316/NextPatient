import QueueItem from "./QueueItem.jsx";

// Renders the waiting patients in the order CE2 sent them (highest priority first)
export default function QueueList({ queue, onEdit, onRemove }) {
    if (queue.length === 0) {
        return <p className="empty-role-msg" style={{ textAlign: "center" }}>The queue is empty.</p>;
    }

    return (
        <div className="modern-queue-list">
            {queue.map((patient, index) => (
                <QueueItem
                    key={patient.id}
                    patient={patient}
                    rank={index + 1}
                    onEdit={onEdit}
                    onRemove={onRemove}
                />
            ))}
        </div>
    );
}