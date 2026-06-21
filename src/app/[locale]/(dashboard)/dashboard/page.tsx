"use client";

import { useTranslations, useLocale } from "next-intl";
import { Users, Weight, Percent, Dumbbell, Trophy } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { AlertsCenter } from "@/components/dashboard/AlertsCenter";
import { BodyCompositionChart } from "@/components/charts/BodyCompositionChart";
import { MultiMetricChart } from "@/components/charts/MultiMetricChart";
import { SmartAnalysis } from "@/components/reports/SmartAnalysis";
import { ReportCard } from "@/components/reports/ReportCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useFamily } from "@/hooks/use-family";
import { useReports } from "@/hooks/use-reports";
import { useNotifications } from "@/hooks/use-notifications";
import { useGoals } from "@/hooks/use-goals";
import { generateAnalysis } from "@/lib/analysis";
import { formatNumber } from "@/lib/utils";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import type { FamilyMember } from "@/types";

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const locale = useLocale() as "en" | "ar";
  const [currentMember, setCurrentMember] = useState<FamilyMember | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("family_members").select("*").eq("user_id", user.id).single()
        .then(({ data }) => setCurrentMember(data));
    });
  }, []);

  const { stats, loading: familyLoading } = useFamily();
  const { reports } = useReports(currentMember?.id ?? null);
  const { notifications, markRead, markAllRead } = useNotifications(currentMember?.id ?? null);
  const { goals } = useGoals(currentMember?.id ?? null);

  const latestReport = reports[0] ?? null;
  const previousReport = reports[1] ?? null;
  const activeGoal = goals.find((g) => !g.is_completed) ?? null;
  const analysis = latestReport ? generateAnalysis(latestReport, previousReport, activeGoal) : null;

  const isAdmin = currentMember?.role === "admin";

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold">{t("title")}</h1>

      {/* Family stats (admin only) */}
      {isAdmin && stats && (
        <section>
          <h2 className="text-base font-semibold text-muted-foreground mb-3">{t("family_overview")}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title={t("total_members")} value={stats.total_members} icon={Users} iconColor="text-primary" bgColor="bg-primary/10" />
            <StatCard title={t("avg_weight")} value={formatNumber(stats.avg_weight)} unit="kg" icon={Weight} iconColor="text-secondary" bgColor="bg-secondary/10" />
            <StatCard title={t("avg_body_fat")} value={formatNumber(stats.avg_pbf)} unit="%" icon={Percent} iconColor="text-accent" bgColor="bg-accent/10" />
            <StatCard title={t("avg_muscle")} value={formatNumber(stats.avg_smm)} unit="kg" icon={Dumbbell} iconColor="text-purple-500" bgColor="bg-purple-50 dark:bg-purple-900/20" />
          </div>
        </section>
      )}

      {/* Personal overview */}
      <section>
        <h2 className="text-base font-semibold text-muted-foreground mb-3">{t("personal")}</h2>
        {!latestReport ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">{t("no_reports")}</p>
              <Button asChild>
                <Link href={`/${locale}/import`}>{t("add_first_report")}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Latest report + analysis */}
            <div className="lg:col-span-2 space-y-4">
              <ReportCard report={latestReport} showActions={false} />
              {analysis && <SmartAnalysis analysis={analysis} />}
            </div>
            {/* Charts */}
            <div className="space-y-4">
              <BodyCompositionChart
                reports={reports.slice(0, 8)}
                metric="weight"
                title={locale === "ar" ? "تطور الوزن" : "Weight Progress"}
                color="#0F4C81"
                unit=" kg"
              />
              <BodyCompositionChart
                reports={reports.slice(0, 8)}
                metric="percent_body_fat"
                title={locale === "ar" ? "نسبة الدهون" : "Body Fat %"}
                color="#F4B400"
                unit="%"
              />
            </div>
          </div>
        )}
      </section>

      {/* Charts grid */}
      {reports.length >= 2 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <BodyCompositionChart
            reports={reports.slice(0, 10)}
            metric="skeletal_muscle_mass"
            title={locale === "ar" ? "الكتلة العضلية" : "Muscle Mass"}
            color="#2BB673"
            unit=" kg"
          />
          <BodyCompositionChart
            reports={reports.slice(0, 10)}
            metric="bmi"
            title="BMI"
            color="#7C3AED"
          />
          <BodyCompositionChart
            reports={reports.slice(0, 10)}
            metric="visceral_fat_level"
            title={locale === "ar" ? "الدهون الحشوية" : "Visceral Fat"}
            color="#EF4444"
          />
        </div>
      )}

      {/* Alerts */}
      <AlertsCenter
        notifications={notifications}
        onMarkRead={markRead}
        onMarkAllRead={markAllRead}
        limit={5}
      />
    </div>
  );
}
