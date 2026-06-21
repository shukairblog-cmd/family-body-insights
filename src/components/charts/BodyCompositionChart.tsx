"use client";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine
} from "recharts";
import { useTranslations, useLocale } from "next-intl";
import type { InBodyReport } from "@/types";
import { formatDateShort } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  reports: InBodyReport[];
  metric: "weight" | "percent_body_fat" | "skeletal_muscle_mass" | "bmi" | "visceral_fat_level";
  title: string;
  color?: string;
  referenceValue?: number;
  unit?: string;
}

export function BodyCompositionChart({ reports, metric, title, color = "#0F4C81", referenceValue, unit = "" }: Props) {
  const t = useTranslations("charts");
  const locale = useLocale();

  const data = [...reports]
    .sort((a, b) => a.test_date.localeCompare(b.test_date))
    .map((r) => ({
      date: formatDateShort(r.test_date, locale as "en" | "ar"),
      value: r[metric] as number | null,
    }))
    .filter((d) => d.value !== null);

  if (data.length < 1) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">{t("no_data")}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(value: number) => [`${value}${unit}`, title]}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--border)" }}
            />
            {referenceValue && (
              <ReferenceLine y={referenceValue} stroke="#F4B400" strokeDasharray="4 4" label={{ value: "Goal", fontSize: 10 }} />
            )}
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2.5}
              dot={{ r: 4, fill: color }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
