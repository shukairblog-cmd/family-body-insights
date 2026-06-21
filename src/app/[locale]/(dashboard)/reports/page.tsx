"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Plus, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportCard } from "@/components/reports/ReportCard";
import { ReportForm } from "@/components/reports/ReportForm";
import { SmartAnalysis } from "@/components/reports/SmartAnalysis";
import { BodyCompositionChart } from "@/components/charts/BodyCompositionChart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFamily } from "@/hooks/use-family";
import { useReports } from "@/hooks/use-reports";
import { useGoals } from "@/hooks/use-goals";
import { generateAnalysis } from "@/lib/analysis";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { FamilyMember, InBodyReport, InBodyReportInsert } from "@/types";

export default function ReportsPage() {
  const t = useTranslations("reports");
  const locale = useLocale() as "en" | "ar";
  const searchParams = useSearchParams();
  const preselectedMemberId = searchParams.get("member");

  const [currentUser, setCurrentUser] = useState<FamilyMember | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(preselectedMemberId);
  const [showForm, setShowForm] = useState(false);
  const [editReport, setEditReport] = useState<InBodyReport | null>(null);
  const supabase = createClient();

  const { members } = useFamily();
  const { reports, loading, addReport, updateReport, deleteReport } = useReports(selectedMemberId);
  const { goals } = useGoals(selectedMemberId);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("family_members").select("*").eq("user_id", user.id).single()
        .then(({ data }) => {
          setCurrentUser(data);
          if (!selectedMemberId) setSelectedMemberId(data?.id ?? null);
        });
    });
  }, []);

  const isAdmin = currentUser?.role === "admin";
  const selectedMember = members.find((m) => m.id === selectedMemberId) ?? currentUser;

  const latestReport = reports[0] ?? null;
  const previousReport = reports[1] ?? null;
  const activeGoal = goals.find((g) => !g.is_completed) ?? null;
  const analysis = latestReport ? generateAnalysis(latestReport, previousReport, activeGoal) : null;

  const handleAdd = async (data: InBodyReportInsert) => {
    if (!selectedMember) return;
    try {
      await addReport(data, selectedMember);
      toast.success(t("save") + " ✓");
      setShowForm(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    }
  };

  const handleUpdate = async (data: InBodyReportInsert) => {
    if (!editReport) return;
    try {
      await updateReport(editReport.id, data);
      toast.success(t("save") + " ✓");
      setEditReport(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("delete_confirm"))) return;
    await deleteReport(id);
    toast.success("Deleted");
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <Select value={selectedMemberId ?? ""} onValueChange={setSelectedMemberId}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Select member" />
              </SelectTrigger>
              <SelectContent>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {locale === "ar" ? m.first_name_ar : m.first_name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" /> {t("add_report")}
          </Button>
        </div>
      </div>

      {/* Form */}
      {(showForm || editReport) && selectedMemberId && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{editReport ? t("edit_report") : t("add_report")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ReportForm
              memberId={selectedMemberId}
              defaultValues={editReport ?? undefined}
              onSubmit={editReport ? handleUpdate : handleAdd}
              onCancel={() => { setShowForm(false); setEditReport(null); }}
            />
          </CardContent>
        </Card>
      )}

      {/* Analysis + Charts */}
      {analysis && !showForm && !editReport && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SmartAnalysis analysis={analysis} />
          <div className="space-y-4">
            <BodyCompositionChart reports={reports.slice(0, 8)} metric="weight" title={locale === "ar" ? "الوزن" : "Weight"} unit=" kg" />
            <BodyCompositionChart reports={reports.slice(0, 8)} metric="percent_body_fat" title={locale === "ar" ? "الدهون %" : "Body Fat %"} color="#F4B400" unit="%" />
          </div>
        </div>
      )}

      {/* Report history */}
      <div>
        <h2 className="text-base font-semibold text-muted-foreground flex items-center gap-2 mb-3">
          <History className="h-4 w-4" /> {t("history")}
        </h2>
        {loading ? (
          <p className="text-muted-foreground">{t("history")}...</p>
        ) : reports.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">{t("no_reports")}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((r) => (
              <ReportCard
                key={r.id}
                report={r}
                onEdit={() => setEditReport(r)}
                onDelete={() => handleDelete(r.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
