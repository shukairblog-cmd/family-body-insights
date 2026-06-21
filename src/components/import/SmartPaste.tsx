"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Clipboard, Sparkles, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { parseSmartPaste } from "@/lib/smart-paste";
import type { SmartPasteResult } from "@/types";

interface Props {
  onExtracted: (data: SmartPasteResult) => void;
}

export function SmartPaste({ onExtracted }: Props) {
  const t = useTranslations("import");
  const [text, setText] = useState("");
  const [result, setResult] = useState<SmartPasteResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleExtract = async () => {
    if (!text.trim()) return;
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 300));
    const extracted = parseSmartPaste(text);
    setResult(extracted);
    setProcessing(false);
  };

  const handleConfirm = () => {
    if (result) onExtracted(result);
  };

  const fieldLabels: Record<string, string> = {
    weight: "Weight / الوزن",
    skeletal_muscle_mass: "SMM / العضلات",
    percent_body_fat: "PBF / الدهون%",
    body_fat_mass: "Body Fat Mass / كتلة الدهون",
    bmi: "BMI",
    visceral_fat_level: "Visceral Fat / الحشوية",
    basal_metabolic_rate: "BMR / الأيض",
    inbody_score: "InBody Score",
    total_body_water: "TBW / الماء",
    protein: "Protein / البروتين",
    minerals: "Minerals / المعادن",
    waist_hip_ratio: "WHR / الخصر-الورك",
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Textarea
          value={text}
          onChange={(e) => { setText(e.target.value); setResult(null); }}
          placeholder={t("paste_placeholder")}
          rows={8}
          className="font-mono text-sm"
          dir="auto"
        />
        <Button onClick={handleExtract} disabled={!text.trim() || processing} className="w-full gap-2">
          <Sparkles className="h-4 w-4" />
          {processing ? "..." : t("extract")}
        </Button>
      </div>

      {result && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">{t("extracted_values")}</CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{t("confidence_score")}:</span>
                <Badge variant={result.confidence_score >= 70 ? "success" : result.confidence_score >= 40 ? "warning" : "destructive"}>
                  {result.confidence_score}%
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(fieldLabels).map(([key, label]) => {
                const val = result[key as keyof SmartPasteResult];
                if (typeof val !== "number") return null;
                return (
                  <div key={key} className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg">
                    <CheckCircle className="h-3.5 w-3.5 text-secondary shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-semibold">{val}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {result.unmatched_lines.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-muted-foreground mb-1">{t("unmatched")}:</p>
                <div className="p-2 bg-muted/20 rounded text-xs font-mono text-muted-foreground space-y-0.5">
                  {result.unmatched_lines.slice(0, 5).map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>
            )}

            <Button onClick={handleConfirm} className="w-full mt-3 gap-2" variant="secondary">
              <CheckCircle className="h-4 w-4" />
              {t("review_save")}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
