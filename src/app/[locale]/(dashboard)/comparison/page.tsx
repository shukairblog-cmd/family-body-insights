"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ComparisonTable } from "@/components/comparison/ComparisonTable";
import { useFamily } from "@/hooks/use-family";
import { useReports } from "@/hooks/use-reports";
import { calcChange, calcChangePercent, getTrend, formatDate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type { FamilyMember, InBodyReport, ComparisonData } from "@/types";

type ComparisonMode = "reports" | "members";

const METRICS: { key: keyof InBodyReport; label_ar: string; label_en: string }[] = [
  { key: "weight", label_ar: "الوزن", label_en: "Weight" },
  { key: "percent_body_fat", label_ar: "نسبة الدهون", label_en: "Body Fat %" },
  { key: "skeletal_muscle_mass", label_ar: "الكتلة العضلية", label_en: "Skeletal Muscle Mass" },
  { key: "bmi", label_ar: "مؤشر كتلة الجسم", label_en: "BMI" },
  { key: "basal_metabolic_rate", label_ar: "معدل الأيض", label_en: "BMR" },
  { key: "visceral_fat_level", label_ar: "الدهون الحشوية", label_en: "Visceral Fat" },
  { key: "waist_hip_ratio", label_ar: "نسبة الخصر للورك", label_en: "Waist-Hip Ratio" },
  { key: "inbody_score", label_ar: "درجة InBody", label_en: "InBody Score" },
  { key: "body_fat_mass", label_ar: "كتلة الدهون", label_en: "Body Fat Mass" },
];

export default function ComparisonPage() {
  const t = useTranslations("comparison");
  const locale = useLocale() as "en" | "ar";
  const [mode, setMode] = useState<ComparisonMode>("reports");
  const [currentUser, setCurrentUser] = useState<FamilyMember | null>(null);

  // Report comparison state
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [reportA, setReportA] = useState<string | null>(null);
  const [reportB, setReportB] = useState<string | null>(null);

  // Member comparison state
  const [memberA, setMemberA] = useState<string | null>(null);
  const [memberB, setMemberB] = useState<string | null>(null);

  const { members } = useFamily();
  const { reports: memberReports } = useReports(selectedMember);
  const { reports: memberAReports } = useReports(memberA);
  const { reports: memberBReports } = useReports(memberB);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("family_members").select("*").eq("user_id", user.id).single()
        .then(({ data }) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setCurrentUser(data as any);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setSelectedMember((data as any)?.id ?? null);
        });
    });
  }, []);

  const buildComparison = (a: InBodyReport | undefined, b: InBodyReport | undefined): ComparisonData[] => {
    if (!a || !b) return [];
    return METRICS.map(({ key, label_ar, label_en }) => {
      const valA = a[key] as number | null;
      const valB = b[key] as number | null;
      const change = calcChange(valA, valB);
      const changePercent = calcChangePercent(valA, valB);
      return {
        label_ar, label_en, key,
        valueA: valA,
        valueB: valB,
        change,
        changePercent,
        trend: getTrend(change),
      };
    });
  };

  const reportCompData = mode === "reports"
    ? buildComparison(
        memberReports.find((r) => r.id === reportA),
        memberReports.find((r) => r.id === reportB)
      )
    : [];

  const memberCompData = mode === "members"
    ? buildComparison(memberAReports[0], memberBReports[0])
    : [];

  const getMemberName = (id: string | null) => {
    const m = members.find((m) => m.id === id);
    return m ? (locale === "ar" ? m.first_name_ar : m.first_name_en) : "—";
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <BarChart3 className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">{t("title")}</h1>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-2">
        <Button
          variant={mode === "reports" ? "default" : "outline"}
          size="sm"
          onClick={() => setMode("reports")}
        >
          {t("compare_reports")}
        </Button>
        {currentUser?.role === "admin" && (
          <Button
            variant={mode === "members" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("members")}
          >
            {t("compare_members")}
          </Button>
        )}
      </div>

      {/* Report comparison */}
      {mode === "reports" && (
        <Card>
          <CardHeader><CardTitle className="text-base">{t("compare_reports")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {currentUser?.role === "admin" && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Member</label>
                <Select value={selectedMember ?? ""} onValueChange={setSelectedMember}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select member" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>{locale === "ar" ? m.first_name_ar : m.first_name_en}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t("date_a")}</label>
                <Select value={reportA ?? ""} onValueChange={setReportA}>
                  <SelectTrigger><SelectValue placeholder={t("date_a")} /></SelectTrigger>
                  <SelectContent>
                    {memberReports.map((r) => (
                      <SelectItem key={r.id} value={r.id}>{formatDate(r.test_date, locale)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t("date_b")}</label>
                <Select value={reportB ?? ""} onValueChange={setReportB}>
                  <SelectTrigger><SelectValue placeholder={t("date_b")} /></SelectTrigger>
                  <SelectContent>
                    {memberReports.map((r) => (
                      <SelectItem key={r.id} value={r.id}>{formatDate(r.test_date, locale)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Member comparison */}
      {mode === "members" && (
        <Card>
          <CardHeader><CardTitle className="text-base">{t("compare_members")}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t("member_a")}</label>
                <Select value={memberA ?? ""} onValueChange={setMemberA}>
                  <SelectTrigger><SelectValue placeholder={t("member_a")} /></SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>{locale === "ar" ? m.first_name_ar : m.first_name_en}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t("member_b")}</label>
                <Select value={memberB ?? ""} onValueChange={setMemberB}>
                  <SelectTrigger><SelectValue placeholder={t("member_b")} /></SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>{locale === "ar" ? m.first_name_ar : m.first_name_en}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Comparison results */}
      {mode === "reports" && reportCompData.length > 0 && (
        <ComparisonTable
          data={reportCompData}
          labelA={memberReports.find((r) => r.id === reportA) ? formatDate(memberReports.find((r) => r.id === reportA)!.test_date, locale) : "A"}
          labelB={memberReports.find((r) => r.id === reportB) ? formatDate(memberReports.find((r) => r.id === reportB)!.test_date, locale) : "B"}
        />
      )}

      {mode === "members" && memberCompData.length > 0 && (
        <ComparisonTable
          data={memberCompData}
          labelA={getMemberName(memberA)}
          labelB={getMemberName(memberB)}
        />
      )}

      {((mode === "reports" && reportCompData.length === 0) || (mode === "members" && memberCompData.length === 0)) && (
        <p className="text-center text-muted-foreground py-12">{t("no_data")}</p>
      )}
    </div>
  );
}
