"use client";

import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { useLocale } from "next-intl";
import type { InBodyReport } from "@/types";
import { formatDateShort } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  reports: InBodyReport[];
  title: string;
}

export function MultiMetricChart({ reports, title }: Props) {
  const locale = useLocale();

  const data = [...reports]
    .sort((a, b) => a.test_date.localeCompare(b.test_date))
    .map((r) => ({
      date: formatDateShort(r.test_date, locale as "en" | "ar"),
      fat: r.body_fat_mass,
      muscle: r.skeletal_muscle_mass,
      water: r.total_body_water,
    }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--border)" }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="fat" fill="#F4B400" name={locale === "ar" ? "الدهون" : "Fat"} radius={[3, 3, 0, 0]} />
            <Bar dataKey="water" fill="#93C5FD" name={locale === "ar" ? "الماء" : "Water"} radius={[3, 3, 0, 0]} />
            <Line type="monotone" dataKey="muscle" stroke="#2BB673" strokeWidth={2.5} name={locale === "ar" ? "العضلات" : "Muscle"} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
