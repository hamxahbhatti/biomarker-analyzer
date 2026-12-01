import { useState } from "react";
import UploadZone from "./components/UploadZone";
import PatientCard from "./components/PatientCard";
import ResultsTable from "./components/ResultsTable";
import { AnalysisResult } from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function handleUpload(file: File) {
    setLoading(true);
    setError(null);
    setResult(null);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/analyze`, { method: "POST", body: form });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail ?? `Server error ${res.status}`);
      }
      setResult(await res.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>
          🧬 Biomarker Analyzer
        </h1>
        <p style={{ color: "var(--text-muted)" }}>
          Upload a lab report PDF to extract, translate, and classify all biomarkers.
        </p>
      </div>

      {error && (
        <div
          style={{
            background: "var(--danger-bg)",
            border: "1px solid var(--danger)",
            borderRadius: "var(--radius)",
            padding: "12px 16px",
            color: "var(--danger)",
            marginBottom: 20,
            fontSize: 14,
          }}
        >
          ⚠ {error}
        </div>
      )}

      {!result ? (
        <UploadZone onUpload={handleUpload} loading={loading} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <PatientCard patient={result.patient} />
          <ResultsTable biomarkers={result.biomarkers} onReset={() => setResult(null)} />
        </div>
      )}
    </div>
  );
}
