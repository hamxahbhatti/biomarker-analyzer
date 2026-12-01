import { useRef, useState, DragEvent, ChangeEvent } from "react";

interface Props {
  onUpload: (file: File) => void;
  loading: boolean;
}

export default function UploadZone({ onUpload, loading }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handle(file: File) {
    if (file.type === "application/pdf") onUpload(file);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handle(file);
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handle(file);
  }

  return (
    <div
      onClick={() => !loading && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      style={{
        border: `2px dashed ${dragging ? "var(--accent)" : "var(--border)"}`,
        borderRadius: "var(--radius)",
        padding: "60px 40px",
        textAlign: "center",
        cursor: loading ? "default" : "pointer",
        background: dragging ? "var(--normal-bg)" : "var(--surface)",
        transition: "all 0.2s",
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        style={{ display: "none" }}
        onChange={onChange}
      />
      <div style={{ fontSize: 48, marginBottom: 16 }}>
        {loading ? "⏳" : "📄"}
      </div>
      <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
        {loading ? "Analyzing your lab report…" : "Drop your lab report PDF here"}
      </p>
      <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
        {loading
          ? "Extracting biomarkers via Groq — this takes ~10 seconds"
          : "or click to browse · PDF only · max 20 MB"}
      </p>
    </div>
  );
}
