import { Recommendation, UrgentFlag, Priority } from "../types";

const PRIORITY_CONFIG: Record<Priority, { color: string; bg: string; label: string }> = {
  urgent:   { color: "#dc2626", bg: "#3b0808", label: "🚨 Urgent" },
  high:     { color: "#ef4444", bg: "#2d0a0a", label: "⚠ High Priority" },
  moderate: { color: "#f59e0b", bg: "#1c1500", label: "● Moderate" },
  low:      { color: "#6c8ef5", bg: "#0d1a3a", label: "○ Low" },
};

function RecommendationCard({ rec }: { rec: Recommendation }) {
  const cfg = PRIORITY_CONFIG[rec.priority] ?? PRIORITY_CONFIG.low;
  return (
    <div style={{ background: "var(--surface)", border: `1px solid ${cfg.color}33`, borderLeft: `3px solid ${cfg.color}`, borderRadius: 10, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: 16 }}>{rec.biomarker}</p>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>Current: {rec.current_value}</p>
        </div>
        <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}44`, whiteSpace: "nowrap" }}>
          {cfg.label}
        </span>
      </div>

      <p style={{ fontSize: 14, color: "#c8cdd8", lineHeight: 1.6 }}>{rec.why_it_matters}</p>

      <div>
        <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Action Plan</p>
        <ul style={{ display: "flex", flexDirection: "column", gap: 6, paddingLeft: 0, listStyle: "none" }}>
          {rec.actions.map((a, i) => (
            <li key={i} style={{ fontSize: 13, display: "flex", gap: 8 }}>
              <span style={{ color: "var(--accent)", flexShrink: 0 }}>{i + 1}.</span>
              <span>{a}</span>
            </li>
          ))}
        </ul>
      </div>

      {(rec.foods_to_increase?.length > 0 || rec.foods_to_reduce?.length > 0) && (
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {rec.foods_to_increase?.length > 0 && (
            <div style={{ flex: 1, minWidth: 160 }}>
              <p style={{ fontSize: 11, color: "#22c55e", fontWeight: 600, marginBottom: 4 }}>↑ INCREASE</p>
              <p style={{ fontSize: 13, color: "#a7f3d0" }}>{rec.foods_to_increase.join(", ")}</p>
            </div>
          )}
          {rec.foods_to_reduce?.length > 0 && (
            <div style={{ flex: 1, minWidth: 160 }}>
              <p style={{ fontSize: 11, color: "#ef4444", fontWeight: 600, marginBottom: 4 }}>↓ REDUCE</p>
              <p style={{ fontSize: 13, color: "#fca5a5" }}>{rec.foods_to_reduce.join(", ")}</p>
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6, paddingTop: 8, borderTop: "1px solid var(--border)" }}>
        <p style={{ fontSize: 12, color: "var(--text-muted)" }}>⏱ {rec.timeframe}</p>
        <p style={{ fontSize: 11, color: "var(--text-muted)", fontStyle: "italic" }}>{rec.policy_source}</p>
      </div>
    </div>
  );
}

interface Props {
  recommendations: Recommendation[];
  urgent_flags: UrgentFlag[];
}

export default function Recommendations({ recommendations, urgent_flags }: Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700 }}>Personalized Recommendations</h2>

      {urgent_flags?.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {urgent_flags.map((f, i) => (
            <div key={i} style={{ background: "#3b0808", border: "1px solid #dc2626", borderRadius: 10, padding: "14px 18px" }}>
              <p style={{ color: "#dc2626", fontWeight: 700, marginBottom: 4 }}>🚨 {f.biomarker}</p>
              <p style={{ fontSize: 13, color: "#fca5a5", marginBottom: 6 }}>{f.message}</p>
              <p style={{ fontSize: 12, color: "#ef4444", fontWeight: 600 }}>{f.action}</p>
            </div>
          ))}
        </div>
      )}

      {recommendations?.length > 0 ? (
        recommendations.map((rec, i) => <RecommendationCard key={i} rec={rec} />)
      ) : (
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>No specific recommendations — all markers are within normal range.</p>
      )}
    </div>
  );
}
