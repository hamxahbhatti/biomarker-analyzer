export type Status = "optimal" | "normal" | "out_of_range";

export interface Biomarker {
  name_english: string;
  name_original: string;
  value_raw: string;
  value_numeric: number | null;
  unit: string;
  reference_range_text: string;
  reference_low: number | null;
  reference_high: number | null;
  status: Status;
}

export interface Patient {
  age: number;
  sex: "male" | "female";
}

export interface AnalysisResult {
  patient: Patient;
  biomarkers: Biomarker[];
}
