import { HealthSummaryData, RiskLevel } from "../types";

const RISK_CONFIG: Record<RiskLevel, { label: string; color: string; bg: string; dot: string }> = {
  low:       { label: "Low",       color: "#22c55e", bg: "#052e16", dot: "🟢" },
  moderate:  { label: "Moderate",  color: "#f59e0b", bg: "#1c1500", dot: "🟡" },
  high:      { label: "High",      color: "#ef4444", bg: "#2d0a0a", dot: "🔴" },
  very_high: { label: "Very High", color: "#dc2626", bg: "#3b0808", dot: "🔴" },
};

function RiskPill({ label, level }: { label: string; level: RiskLevel }) {
  const cfg = RISK_CONFIG[level] ?? RISK_CONFIG.low;
  return (
    <div style={{ flex: 1, minWidth: 140, background: cfg.bg, borderRadius: 10, padding: "14px 18px", border: `1px solid ${cfg.color}44` }}>
      <p style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>{label}</p>
      <p style={{ fontSize: 20, fontWeight: 700, color: cfg.color }}>{cfg.dot} {cfg.label}</p>
    </div>
  );
}

export default function HealthSummary({ summary }: { summary: HealthSummaryData }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Headline */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "16px 20px" }}>
        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>Overall Assessment</p>
        <p style={{ fontSize: 17, fontWeight: 600 }}>{summary.headline}</p>
      </div>

      {/* Risk tiers */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <RiskPill label="Cardiovascular" level={summary.cardiovascular_risk} />
        <RiskPill label="Metabolic" level={summary.metabolic_risk} />
        <RiskPill label="Inflammatory" level={summary.inflammatory_risk} />
      </div>

      {/* Positives + Concerns */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200, background: "#052e16", border: "1px solid #22c55e44", borderRadius: 10, padding: "14px 18px" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#22c55e", marginBottom: 10 }}>✓ Positive Findings</p>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
            {summary.positive_findings.map((f, i) => (
              <li key={i} style={{ fontSize: 13, color: "#a7f3d0" }}>· {f}</li>
            ))}
          </ul>
        </div>
        <div style={{ flex: 1, minWidth: 200, background: "#1c1500", border: "1px solid #f59e0b44", borderRadius: 10, padding: "14px 18px" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#f59e0b", marginBottom: 10 }}>⚠ Key Concerns</p>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
            {summary.key_concerns.map((c, i) => (
              <li key={i} style={{ fontSize: 13, color: "#fde68a" }}>· {c}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
