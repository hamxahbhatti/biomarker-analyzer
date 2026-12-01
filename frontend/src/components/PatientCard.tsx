import { Patient } from "../types";

export default function PatientCard({ patient }: { patient: Patient }) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "16px 24px",
        display: "flex",
        gap: 32,
        alignItems: "center",
      }}
    >
      <span style={{ fontSize: 32 }}>🧬</span>
      <div>
        <p style={{ color: "var(--text-muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Patient Profile
        </p>
        <p style={{ fontWeight: 700, fontSize: 18, marginTop: 2 }}>
          {patient.sex === "male" ? "Male" : "Female"} · {patient.age} years old
        </p>
      </div>
    </div>
  );
}
