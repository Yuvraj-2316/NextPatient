import { useState } from "react";

// A yes/no popup for actions that can't be undone (delete staff, resolve complaint).
// `onConfirm` may be async; if it throws, the error is shown and the popup stays open.
export default function ConfirmModal({
    title,
    message,
    confirmLabel,
    confirmColor = "var(--danger)",
    onConfirm,
    onCancel
}) {
    const [working, setWorking] = useState(false);
    const [error, setError] = useState("");

    async function handleConfirm() {
        setWorking(true);
        setError("");
        try {
            await onConfirm();
        } catch (err) {
            setError(err.message);
            setWorking(false);
        }
    }

    return (
        // Clicking the dark background closes the popup; clicks inside the box don't
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal-content" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <h3 style={{ marginTop: 0 }}>{title}</h3>
                <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>{message}</p>

                {error && <p style={{ color: "#dc2626", fontSize: "0.9rem" }}>⚠️ {error}</p>}

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
                    <button
                        type="button"
                        onClick={onCancel}
                        style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border-mid)", boxShadow: "none", width: "auto" }}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={working}
                        style={{ background: confirmColor, color: "white", boxShadow: "none", width: "auto" }}
                    >
                        {working ? "Please wait..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
