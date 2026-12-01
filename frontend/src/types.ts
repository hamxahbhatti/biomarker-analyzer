export type Status = "optimal" | "normal" | "out_of_range";
export type RiskLevel = "low" | "moderate" | "high" | "very_high";
export type Priority = "urgent" | "high" | "moderate" | "low";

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

export interface HealthSummaryData {
  cardiovascular_risk: RiskLevel;
  metabolic_risk: RiskLevel;
  inflammatory_risk: RiskLevel;
  headline: string;
  positive_findings: string[];
  key_concerns: string[];
}

export interface Recommendation {
  biomarker: string;
  priority: Priority;
  current_value: string;
  why_it_matters: string;
  actions: string[];
  foods_to_increase: string[];
  foods_to_reduce: string[];
  timeframe: string;
  policy_source: string;
}

export interface UrgentFlag {
  biomarker: string;
  message: string;
  action: string;
}

export interface AnalysisResult {
  patient: Patient;
  biomarkers: Biomarker[];
  health_summary: HealthSummaryData;
  recommendations: Recommendation[];
  urgent_flags: UrgentFlag[];
}
