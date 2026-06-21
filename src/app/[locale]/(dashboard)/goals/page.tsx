"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Plus, Target, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GoalForm } from "@/components/goals/GoalForm";
import { GoalProgressChart } from "@/components/charts/GoalProgressChart";
import { useGoals } from "@/hooks/use-goals";
import { useReports } from "@/hooks/use-reports";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { FamilyMember } from "@/types";

export default function GoalsPage() {
  const t = useTranslations("goals");
  const locale = useLocale() as "en" | "ar";
  const [currentMember, setCurrentMember] = useState<FamilyMember | null>(null);
  const [showForm, setShowForm] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("family_members").select("*").eq("user_id", user.id).single()
        .then(({ data }) => setCurrentMember(data));
    });
  }, []);

  const { goals, loading, addGoal, updateGoal, deleteGoal } = useGoals(currentMember?.id ?? null);
  const { reports } = useReports(currentMember?.id ?? null);
  const latestReport = reports[0] ?? null;

  const handleAdd = async (data: Parameters<typeof addGoal>[0]) => {
    try {
      await addGoal(data);
      toast.success(t("save") + " ✓");
      setShowForm(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    }
  };

  const handleComplete = async (id: string) => {
    await updateGoal(id, { is_completed: true });
    toast.success(t("completed"));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">{t("title")}</h1>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="h-4 w-4" /> {t("add_goal")}
        </Button>
      </div>

      {showForm && currentMember && (
        <Card>
          <CardHeader><CardTitle className="text-base">{t("add_goal")}</CardTitle></CardHeader>
          <CardContent>
            <GoalForm
              memberId={currentMember.id}
              onSubmit={handleAdd}
              onCancel={() => setShowForm(false)}
            />
          </CardContent>
        </Card>
      )}

      {loading ? (
        <p className="text-muted-foreground">{t("title")}...</p>
      ) : goals.length === 0 ? (
        <div className="text-center py-16">
          <Target className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="text-muted-foreground">{t("no_goals")}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => (
            <Card key={goal.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {goal.is_completed
                      ? <CheckCircle2 className="h-5 w-5 text-secondary" />
                      : <Clock className="h-5 w-5 text-accent" />
                    }
                    <CardTitle className="text-base">
                      {goal.is_completed ? t("completed") : t("in_progress")}
                    </CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    {goal.target_date && (
                      <Badge variant="outline" className="text-xs">
                        {formatDate(goal.target_date, locale)}
                      </Badge>
                    )}
                    {!goal.is_completed && (
                      <Button size="sm" variant="ghost" onClick={() => handleComplete(goal.id)} className="h-7 text-xs text-secondary">
                        {t("completed")}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => deleteGoal(goal.id)} className="h-7 text-xs text-red-500">
                      ✕
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  {goal.target_weight && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t("target_weight")}</span>
                      <span className="font-medium">{goal.target_weight} kg</span>
                    </div>
                  )}
                  {goal.target_pbf && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t("target_pbf")}</span>
                      <span className="font-medium">{goal.target_pbf}%</span>
                    </div>
                  )}
                  {goal.target_smm && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t("target_smm")}</span>
                      <span className="font-medium">{goal.target_smm} kg</span>
                    </div>
                  )}
                </div>
                {latestReport && !goal.is_completed && (
                  <GoalProgressChart goal={goal} latestReport={latestReport} />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
