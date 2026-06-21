"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { FileText, Calendar, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, getBMICategory } from "@/lib/utils";
import type { InBodyReport } from "@/types";

interface Props {
  report: InBodyReport;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
}

export function ReportCard({ report, onEdit, onDelete, showActions = true }: Props) {
  const t = useTranslations("reports");
  const locale = useLocale() as "en" | "ar";
  const bmiCat = getBMICategory(report.bmi, locale);

  return (
    <Card className="hover:shadow-card-hover transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-semibold">{formatDate(report.test_date, locale)}</span>
              </div>
              {report.inbody_score && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  Score: <strong>{report.inbody_score}</strong>
                </p>
              )}
            </div>
          </div>
          {report.import_source !== "manual" && (
            <Badge variant="outline" className="text-xs shrink-0">
              {t(report.import_source as "ocr" | "smart_paste")}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            { label: locale === "ar" ? "الوزن" : "Weight", value: report.weight, unit: "kg" },
            { label: locale === "ar" ? "دهون %" : "Fat %", value: report.percent_body_fat, unit: "%" },
            { label: locale === "ar" ? "عضلات" : "Muscle", value: report.skeletal_muscle_mass, unit: "kg" },
          ].map(({ label, value, unit }) => (
            <div key={label} className="text-center p-2 bg-muted/30 rounded-lg">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-base font-bold text-foreground">{value?.toFixed(1) ?? "—"}</p>
              <p className="text-xs text-muted-foreground">{unit}</p>
            </div>
          ))}
        </div>

        {report.bmi && (
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs text-muted-foreground">BMI {report.bmi.toFixed(1)}</span>
            <Badge variant="outline" className={bmiCat.color}>{bmiCat.label}</Badge>
          </div>
        )}

        {showActions && (
          <div className="flex gap-2 mt-4">
            <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5 me-1" /> {t("edit_report")}
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50" onClick={onDelete}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
