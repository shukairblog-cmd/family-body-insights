"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { Upload, ClipboardPaste, PenLine } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SmartPaste } from "@/components/import/SmartPaste";
import { OCRImport } from "@/components/import/OCRImport";
import { ReportForm } from "@/components/reports/ReportForm";
import { useReports } from "@/hooks/use-reports";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { FamilyMember, SmartPasteResult, InBodyReportInsert } from "@/types";

type ImportMode = "manual" | "ocr" | "smart_paste";

export default function ImportPage() {
  const t = useTranslations("import");
  const locale = useLocale() as "en" | "ar";
  const router = useRouter();
  const [mode, setMode] = useState<ImportMode>("smart_paste");
  const [currentMember, setCurrentMember] = useState<FamilyMember | null>(null);
  const [prefillData, setPrefillData] = useState<Partial<InBodyReportInsert> | null>(null);
  const [importSource, setImportSource] = useState<ImportMode>("smart_paste");
  const [confidence, setConfidence] = useState<number | undefined>();
  const [rawText, setRawText] = useState<string | undefined>();
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("family_members").select("*").eq("user_id", user.id).single()
        .then(({ data }) => setCurrentMember(data));
    });
  }, []);

  const { addReport } = useReports(currentMember?.id ?? null);

  const handleSmartPasteExtracted = (result: SmartPasteResult) => {
    setPrefillData({
      weight: result.weight ?? null,
      skeletal_muscle_mass: result.skeletal_muscle_mass ?? null,
      percent_body_fat: result.percent_body_fat ?? null,
      body_fat_mass: result.body_fat_mass ?? null,
      bmi: result.bmi ?? null,
      visceral_fat_level: result.visceral_fat_level ?? null,
      basal_metabolic_rate: result.basal_metabolic_rate ?? null,
      inbody_score: result.inbody_score ?? null,
      total_body_water: result.total_body_water ?? null,
      protein: result.protein ?? null,
      minerals: result.minerals ?? null,
      waist_hip_ratio: result.waist_hip_ratio ?? null,
    });
    setImportSource("smart_paste");
    setConfidence(result.confidence_score);
    setMode("manual"); // switch to form for review
  };

  const handleOCRExtracted = (result: SmartPasteResult, text: string) => {
    handleSmartPasteExtracted(result);
    setImportSource("ocr");
    setRawText(text);
  };

  const handleSave = async (data: InBodyReportInsert) => {
    if (!currentMember) return;
    try {
      await addReport({
        ...data,
        import_source: importSource,
        confidence_score: confidence ?? null,
        raw_import_text: rawText ?? null,
      }, currentMember);
      toast.success(t("review_save") + " ✓");
      router.push(`/${locale}/reports`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    }
  };

  const tabs: { key: ImportMode; icon: React.ElementType; label: string }[] = [
    { key: "smart_paste", icon: ClipboardPaste, label: t("smart_paste") },
    { key: "ocr", icon: Upload, label: t("ocr") },
    { key: "manual", icon: PenLine, label: t("manual") },
  ];

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-2">
        <Upload className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">{t("title")}</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(({ key, icon: Icon, label }) => (
          <Button
            key={key}
            variant={mode === key ? "default" : "outline"}
            size="sm"
            onClick={() => { setMode(key); setPrefillData(null); }}
            className="gap-2"
          >
            <Icon className="h-4 w-4" />
            {label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {mode === "smart_paste" ? t("smart_paste") : mode === "ocr" ? t("ocr") : t("manual")}
          </CardTitle>
          {mode === "smart_paste" && (
            <p className="text-sm text-muted-foreground">{t("paste_description")}</p>
          )}
          {mode === "ocr" && (
            <p className="text-sm text-muted-foreground">{t("ocr_description")}</p>
          )}
        </CardHeader>
        <CardContent>
          {mode === "smart_paste" && (
            <SmartPaste onExtracted={handleSmartPasteExtracted} />
          )}
          {mode === "ocr" && (
            <OCRImport onExtracted={handleOCRExtracted} />
          )}
          {mode === "manual" && currentMember && (
            <ReportForm
              memberId={currentMember.id}
              prefillData={prefillData ?? undefined}
              importSource={importSource}
              confidenceScore={confidence}
              onSubmit={handleSave}
              onCancel={() => { setMode("smart_paste"); setPrefillData(null); }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
