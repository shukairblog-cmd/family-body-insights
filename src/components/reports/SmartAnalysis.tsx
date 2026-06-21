"use client";

import { useTranslations, useLocale } from "next-intl";
import { Brain, TrendingUp, TrendingDown, Minus, CheckCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AnalysisResult } from "@/types";

interface Props {
  analysis: AnalysisResult;
}

const scoreConfig = {
  excellent: { color: "text-secondary", bg: "bg-green-50 dark:bg-green-900/20", badge: "success" as const },
  good: { color: "text-primary", bg: "bg-blue-50 dark:bg-blue-900/20", badge: "default" as const },
  fair: { color: "text-accent", bg: "bg-yellow-50 dark:bg-yellow-900/20", badge: "warning" as const },
  poor: { color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20", badge: "destructive" as const },
};

export function SmartAnalysis({ analysis }: Props) {
  const t = useTranslations("analysis");
  const locale = useLocale() as "en" | "ar";
  const cfg = scoreConfig[analysis.score];

  const items = [
    { label: t("weight_trend"), text: locale === "ar" ? analysis.weight_ar : analysis.weight_en },
    { label: t("fat_trend"), text: locale === "ar" ? analysis.fat_ar : analysis.fat_en },
    { label: t("muscle_trend"), text: locale === "ar" ? analysis.muscle_ar : analysis.muscle_en },
    { label: t("bmi_status"), text: locale === "ar" ? analysis.bmi_ar : analysis.bmi_en },
    { label: t("visceral_status"), text: locale === "ar" ? analysis.visceral_ar : analysis.visceral_en },
  ];

  if (analysis.goal_ar || analysis.goal_en) {
    items.push({ label: t("goal_progress"), text: locale === "ar" ? (analysis.goal_ar ?? "") : (analysis.goal_en ?? "") });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            {t("title")}
          </CardTitle>
          <Badge variant={cfg.badge}>{t(analysis.score)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall */}
        <div className={cn("p-3 rounded-lg", cfg.bg)}>
          <p className={cn("text-sm font-semibold", cfg.color)}>
            {locale === "ar" ? analysis.overall_ar : analysis.overall_en}
          </p>
        </div>

        {/* Detail items */}
        <div className="space-y-3">
          {items.map(({ label, text }) => (
            <div key={label} className="flex gap-2">
              <div className="mt-0.5 shrink-0">
                {text.includes("excellent") || text.includes("ممتاز") || text.includes("جيد") || text.includes("good")
                  ? <CheckCircle className="h-4 w-4 text-secondary" />
                  : text.includes("increase") || text.includes("ارتفع") || text.includes("انخفض") || text.includes("obese")
                  ? <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  : <Minus className="h-4 w-4 text-muted-foreground" />
                }
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</p>
                <p className="text-sm text-foreground mt-0.5">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
