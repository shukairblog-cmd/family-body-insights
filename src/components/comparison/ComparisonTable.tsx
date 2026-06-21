"use client";

import { useTranslations, useLocale } from "next-intl";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ComparisonData } from "@/types";

interface Props {
  data: ComparisonData[];
  labelA: string;
  labelB: string;
}

export function ComparisonTable({ data, labelA, labelB }: Props) {
  const t = useTranslations("comparison");
  const locale = useLocale() as "en" | "ar";

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{t("compare_reports")}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-start p-3 font-semibold text-muted-foreground">{t("metric")}</th>
                <th className="text-center p-3 font-semibold text-primary">{labelA}</th>
                <th className="text-center p-3 font-semibold text-secondary">{labelB}</th>
                <th className="text-center p-3 font-semibold text-muted-foreground">{t("change")}</th>
                <th className="text-center p-3 font-semibold text-muted-foreground">{t("change_percent")}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => {
                const label = locale === "ar" ? row.label_ar : row.label_en;
                const TrendIcon = row.trend === "up" ? TrendingUp : row.trend === "down" ? TrendingDown : Minus;
                const trendColor = row.trend === "up" ? "text-secondary" : row.trend === "down" ? "text-red-500" : "text-muted-foreground";

                return (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="p-3 font-medium">{label}</td>
                    <td className="p-3 text-center">{row.valueA?.toFixed(2) ?? "—"}</td>
                    <td className="p-3 text-center">{row.valueB?.toFixed(2) ?? "—"}</td>
                    <td className="p-3 text-center">
                      {row.change !== null ? (
                        <div className={cn("flex items-center justify-center gap-1", trendColor)}>
                          <TrendIcon className="h-3.5 w-3.5" />
                          {row.change > 0 ? "+" : ""}{row.change.toFixed(2)}
                        </div>
                      ) : "—"}
                    </td>
                    <td className={cn("p-3 text-center font-medium", trendColor)}>
                      {row.changePercent !== null ? `${row.changePercent > 0 ? "+" : ""}${row.changePercent.toFixed(1)}%` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
