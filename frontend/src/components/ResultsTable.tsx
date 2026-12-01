import { Biomarker, Status } from "../types";

const STATUS_CONFIG: Record<Status, { label: string; color: string; bg: string; icon: string }> = {
  optimal: { label: "Optimal", color: "var(--optimal)", bg: "var(--optimal-bg)", icon: "✦" },
  normal: { label: "Normal", color: "var(--normal)", bg: "var(--normal-bg)", icon: "✓" },
  out_of_range: { label: "Out of Range", color: "var(--danger)", bg: "var(--danger-bg)", icon: "!" },
};

function Badge({ status }: { status: Status }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 10px",
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 600,
        color: cfg.color,
        background: cfg.bg,
        border: `1px solid ${cfg.color}33`,
      }}
    >
      {cfg.icon} {cfg.label}
    </span>
  );
}

interface Props {
  biomarkers: Biomarker[];
  onReset: () => void;
}

export default function ResultsTable({ biomarkers, onReset }: Props) {
  const counts = biomarkers.reduce(
    (acc, b) => { acc[b.status]++; return acc; },
    { optimal: 0, normal: 0, out_of_range: 0 } as Record<Status, number>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Summary */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {(["optimal", "normal", "out_of_range"] as Status[]).map((s) => {
          const cfg = STATUS_CONFIG[s];
          return (
            <div
              key={s}
              style={{
                flex: 1,
                minWidth: 140,
                background: cfg.bg,
                border: `1px solid ${cfg.color}44`,
                borderRadius: "var(--radius)",
                padding: "12px 20px",
              }}
            >
              <p style={{ color: cfg.color, fontSize: 28, fontWeight: 700 }}>{counts[s]}</p>
              <p style={{ color: "var(--text-muted)", fontSize: 13 }}>{cfg.label}</p>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div style={{ background: "var(--surface)", borderRadius: "var(--radius)", overflow: "hidden", border: "1px solid var(--border)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--surface-2)", borderBottom: "1px solid var(--border)" }}>
              {["Biomarker", "Value", "Unit", "Reference Range", "Status"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {biomarkers.map((b, i) => (
              <tr
                key={i}
                style={{
                  borderBottom: i < biomarkers.length - 1 ? "1px solid var(--border)" : "none",
                  background: b.status === "out_of_range" ? "#1a0a0a" : "transparent",
                }}
              >
                <td style={{ padding: "12px 16px" }}>
                  <p style={{ fontWeight: 500 }}>{b.name_english}</p>
                  {b.name_original !== b.name_english && (
                    <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{b.name_original}</p>
                  )}
                </td>
                <td style={{ padding: "12px 16px", fontWeight: 700, color: b.status === "out_of_range" ? "var(--danger)" : "var(--text)" }}>
                  {b.value_raw}
                </td>
                <td style={{ padding: "12px 16px", color: "var(--text-muted)", fontSize: 13 }}>{b.unit}</td>
                <td style={{ padding: "12px 16px", color: "var(--text-muted)", fontSize: 13 }}>{b.reference_range_text}</td>
                <td style={{ padding: "12px 16px" }}>
                  <Badge status={b.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={onReset}
        style={{
          alignSelf: "flex-start",
          padding: "10px 20px",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          background: "var(--surface)",
          color: "var(--text)",
          fontSize: 14,
        }}
      >
        ← Analyze another report
      </button>
    </div>
  );
}
