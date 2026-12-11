import { urgencyLabel } from "../utils/triage.js";

// The patient currently with the doctor (or a message when nobody is)
export default function NowServing({ patient }) {
    if (!patient) {
        return <>No one is currently being served</>;
    }

    return (
        <>
            {patient.name}
            <br />
            <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "#b91c1c" }}>
                (Priority: {urgencyLabel(patient.triageScore)})
            </span>
        </>
    );
}
