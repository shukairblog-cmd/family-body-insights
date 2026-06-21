"use client";

import { RadialBarChart, RadialBar, ResponsiveContainer, Legend } from "recharts";
import { useTranslations } from "next-intl";
import type { Goal, InBodyReport } from "@/types";
import { getGoalProgress } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface Props {
  goal: Goal;
  latestReport: InBodyReport | null;
}

export function GoalProgressChart({ goal, latestReport }: Props) {
  const t = useTranslations("goals");

  const weightProgress = getGoalProgress(latestReport?.weight ?? null, goal.target_weight, true);
  const fatProgress = getGoalProgress(latestReport?.percent_body_fat ?? null, goal.target_pbf, true);
  const muscleProgress = getGoalProgress(latestReport?.skeletal_muscle_mass ?? null, goal.target_smm, false);

  const items = [
    { label: t("target_weight"), progress: weightProgress, current: latestReport?.weight, target: goal.target_weight, unit: "kg" },
    { label: t("target_pbf"), progress: fatProgress, current: latestReport?.percent_body_fat, target: goal.target_pbf, unit: "%" },
    { label: t("target_smm"), progress: muscleProgress, current: latestReport?.skeletal_muscle_mass, target: goal.target_smm, unit: "kg" },
  ].filter((i) => i.target !== null);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{t("progress")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {items.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-medium">{item.label}</span>
              <span className="text-muted-foreground">
                {item.current?.toFixed(1) ?? "—"} / {item.target?.toFixed(1)}{item.unit}
              </span>
            </div>
            <Progress value={item.progress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">{Math.round(item.progress)}%</p>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">{t("no_goals")}</p>
        )}
      </CardContent>
    </Card>
  );
}
