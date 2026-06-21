import type { Database } from "./database";

export type Family = Database["public"]["Tables"]["families"]["Row"];
export type FamilyMember = Database["public"]["Tables"]["family_members"]["Row"];
export type InBodyReport = Database["public"]["Tables"]["inbody_reports"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type Goal = Database["public"]["Tables"]["goals"]["Row"];

export type FamilyMemberInsert = Database["public"]["Tables"]["family_members"]["Insert"];
export type InBodyReportInsert = Database["public"]["Tables"]["inbody_reports"]["Insert"];
export type GoalInsert = Database["public"]["Tables"]["goals"]["Insert"];

export type Locale = "en" | "ar";

export interface SmartPasteResult {
  weight?: number;
  skeletal_muscle_mass?: number;
  percent_body_fat?: number;
  body_fat_mass?: number;
  bmi?: number;
  visceral_fat_level?: number;
  basal_metabolic_rate?: number;
  inbody_score?: number;
  total_body_water?: number;
  protein?: number;
  minerals?: number;
  waist_hip_ratio?: number;
  confidence_score: number;
  unmatched_lines: string[];
}

export interface AnalysisResult {
  overall_ar: string;
  overall_en: string;
  weight_ar: string;
  weight_en: string;
  fat_ar: string;
  fat_en: string;
  muscle_ar: string;
  muscle_en: string;
  bmi_ar: string;
  bmi_en: string;
  visceral_ar: string;
  visceral_en: string;
  goal_ar: string | null;
  goal_en: string | null;
  score: "excellent" | "good" | "fair" | "poor";
}

export interface ComparisonData {
  label_ar: string;
  label_en: string;
  key: keyof InBodyReport;
  valueA: number | null;
  valueB: number | null;
  change: number | null;
  changePercent: number | null;
  trend: "up" | "down" | "neutral";
}

export interface AlertConfig {
  fat_increase_threshold: number;
  muscle_decrease_threshold: number;
  visceral_risk_level: number;
  overdue_test_days: number;
}

export interface FamilyStats {
  total_members: number;
  avg_weight: number | null;
  avg_pbf: number | null;
  avg_smm: number | null;
  top_achiever: FamilyMember | null;
  unread_alerts: number;
}

export interface ChartDataPoint {
  date: string;
  value: number | null;
  label?: string;
}

export interface SegmentalData {
  right_arm: { fat: number; muscle: number };
  left_arm: { fat: number; muscle: number };
  trunk: { fat: number; muscle: number };
  right_leg: { fat: number; muscle: number };
  left_leg: { fat: number; muscle: number };
}
