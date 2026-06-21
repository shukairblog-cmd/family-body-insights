import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, differenceInDays } from "date-fns";
import { ar, enUS } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, locale: "en" | "ar" = "en"): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd MMM yyyy", { locale: locale === "ar" ? ar : enUS });
}

export function formatDateShort(date: string | Date, locale: "en" | "ar" = "en"): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "MMM yyyy", { locale: locale === "ar" ? ar : enUS });
}

export function daysSince(date: string): number {
  return differenceInDays(new Date(), parseISO(date));
}

export function formatNumber(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined) return "—";
  return value.toFixed(decimals);
}

export function calcChange(prev: number | null, curr: number | null): number | null {
  if (prev === null || curr === null) return null;
  return curr - prev;
}

export function calcChangePercent(prev: number | null, curr: number | null): number | null {
  if (prev === null || curr === null || prev === 0) return null;
  return ((curr - prev) / prev) * 100;
}

export function getTrend(change: number | null): "up" | "down" | "neutral" {
  if (change === null || Math.abs(change) < 0.01) return "neutral";
  return change > 0 ? "up" : "down";
}

export function calcAge(birthDate: string | null): number | null {
  if (!birthDate) return null;
  const today = new Date();
  const birth = parseISO(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export function getBMICategory(bmi: number | null, locale: "en" | "ar" = "en"): { label: string; color: string } {
  if (bmi === null) return { label: "—", color: "text-muted-foreground" };
  if (bmi < 18.5) return { label: locale === "ar" ? "نقص الوزن" : "Underweight", color: "text-blue-500" };
  if (bmi < 25) return { label: locale === "ar" ? "طبيعي" : "Normal", color: "text-secondary" };
  if (bmi < 30) return { label: locale === "ar" ? "زيادة الوزن" : "Overweight", color: "text-accent" };
  return { label: locale === "ar" ? "سمنة" : "Obese", color: "text-red-500" };
}

export function getPBFCategory(pbf: number | null, gender: "male" | "female", locale: "en" | "ar" = "en"): { label: string; color: string } {
  if (pbf === null) return { label: "—", color: "text-muted-foreground" };
  const limits = gender === "male" ? { low: 10, normal: 20, high: 25 } : { low: 18, normal: 28, high: 32 };
  if (pbf < limits.low) return { label: locale === "ar" ? "منخفض" : "Low", color: "text-blue-500" };
  if (pbf < limits.normal) return { label: locale === "ar" ? "طبيعي" : "Normal", color: "text-secondary" };
  if (pbf < limits.high) return { label: locale === "ar" ? "مرتفع" : "High", color: "text-accent" };
  return { label: locale === "ar" ? "مرتفع جداً" : "Very High", color: "text-red-500" };
}

export function getVisceralCategory(level: number | null, locale: "en" | "ar" = "en"): { label: string; color: string } {
  if (level === null) return { label: "—", color: "text-muted-foreground" };
  if (level < 10) return { label: locale === "ar" ? "طبيعي" : "Normal", color: "text-secondary" };
  if (level < 15) return { label: locale === "ar" ? "خطر" : "Risk", color: "text-accent" };
  return { label: locale === "ar" ? "خطر عالٍ" : "High Risk", color: "text-red-500" };
}

export function getGoalProgress(current: number | null, target: number | null, inverse = false): number {
  if (current === null || target === null) return 0;
  if (inverse) {
    // For fat/weight: lower is better
    const maxExpected = current * 1.2;
    const progress = ((maxExpected - current) / (maxExpected - target)) * 100;
    return Math.min(100, Math.max(0, progress));
  }
  // For muscle: higher is better
  const progress = (current / target) * 100;
  return Math.min(100, Math.max(0, progress));
}
