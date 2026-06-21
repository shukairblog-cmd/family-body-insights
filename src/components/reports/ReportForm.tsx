"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { InBodyReport, InBodyReportInsert } from "@/types";

const schema = z.object({
  test_date: z.string().min(1),
  weight: z.coerce.number().optional(),
  inbody_score: z.coerce.number().optional(),
  skeletal_muscle_mass: z.coerce.number().optional(),
  body_fat_mass: z.coerce.number().optional(),
  percent_body_fat: z.coerce.number().optional(),
  total_body_water: z.coerce.number().optional(),
  protein: z.coerce.number().optional(),
  minerals: z.coerce.number().optional(),
  bmi: z.coerce.number().optional(),
  waist_hip_ratio: z.coerce.number().optional(),
  visceral_fat_level: z.coerce.number().optional(),
  basal_metabolic_rate: z.coerce.number().optional(),
  target_weight: z.coerce.number().optional(),
  weight_control: z.coerce.number().optional(),
  fat_control: z.coerce.number().optional(),
  muscle_control: z.coerce.number().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  memberId: string;
  defaultValues?: Partial<InBodyReport>;
  prefillData?: Partial<InBodyReportInsert>;
  importSource?: "manual" | "ocr" | "smart_paste";
  confidenceScore?: number;
  onSubmit: (data: InBodyReportInsert) => Promise<void>;
  onCancel: () => void;
}

export function ReportForm({ memberId, defaultValues, prefillData, importSource = "manual", confidenceScore, onSubmit, onCancel }: Props) {
  const t = useTranslations("reports");
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      test_date: defaultValues?.test_date ?? prefillData?.test_date ?? new Date().toISOString().split("T")[0],
      weight: defaultValues?.weight ?? prefillData?.weight ?? undefined,
      inbody_score: defaultValues?.inbody_score ?? prefillData?.inbody_score ?? undefined,
      skeletal_muscle_mass: defaultValues?.skeletal_muscle_mass ?? prefillData?.skeletal_muscle_mass ?? undefined,
      body_fat_mass: defaultValues?.body_fat_mass ?? prefillData?.body_fat_mass ?? undefined,
      percent_body_fat: defaultValues?.percent_body_fat ?? prefillData?.percent_body_fat ?? undefined,
      total_body_water: defaultValues?.total_body_water ?? prefillData?.total_body_water ?? undefined,
      protein: defaultValues?.protein ?? prefillData?.protein ?? undefined,
      minerals: defaultValues?.minerals ?? prefillData?.minerals ?? undefined,
      bmi: defaultValues?.bmi ?? prefillData?.bmi ?? undefined,
      waist_hip_ratio: defaultValues?.waist_hip_ratio ?? prefillData?.waist_hip_ratio ?? undefined,
      visceral_fat_level: defaultValues?.visceral_fat_level ?? prefillData?.visceral_fat_level ?? undefined,
      basal_metabolic_rate: defaultValues?.basal_metabolic_rate ?? prefillData?.basal_metabolic_rate ?? undefined,
      target_weight: defaultValues?.target_weight ?? prefillData?.target_weight ?? undefined,
      weight_control: defaultValues?.weight_control ?? prefillData?.weight_control ?? undefined,
      fat_control: defaultValues?.fat_control ?? prefillData?.fat_control ?? undefined,
      muscle_control: defaultValues?.muscle_control ?? prefillData?.muscle_control ?? undefined,
      notes: defaultValues?.notes ?? undefined,
    },
  });

  const onFormSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      await onSubmit({
        member_id: memberId,
        test_date: data.test_date,
        weight: data.weight ?? null,
        inbody_score: data.inbody_score ?? null,
        skeletal_muscle_mass: data.skeletal_muscle_mass ?? null,
        body_fat_mass: data.body_fat_mass ?? null,
        percent_body_fat: data.percent_body_fat ?? null,
        total_body_water: data.total_body_water ?? null,
        protein: data.protein ?? null,
        minerals: data.minerals ?? null,
        bmi: data.bmi ?? null,
        waist_hip_ratio: data.waist_hip_ratio ?? null,
        visceral_fat_level: data.visceral_fat_level ?? null,
        basal_metabolic_rate: data.basal_metabolic_rate ?? null,
        target_weight: data.target_weight ?? null,
        weight_control: data.weight_control ?? null,
        fat_control: data.fat_control ?? null,
        muscle_control: data.muscle_control ?? null,
        notes: data.notes ?? null,
        import_source: importSource,
        confidence_score: confidenceScore ?? null,
      });
    } finally {
      setSaving(false);
    }
  };

  const Field = ({ name, label, step = "0.1" }: { name: keyof FormData; label: string; step?: string }) => (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} type="number" step={step} {...register(name)} className={cn(errors[name] && "border-red-500")} />
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {confidenceScore !== undefined && (
        <div className="p-3 rounded-lg bg-accent/20 text-sm">
          {t("confidence")}: <strong>{confidenceScore}%</strong>
          {confidenceScore < 70 && <span className="text-red-600 ms-2">— {t("missing_fields")}</span>}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="test_date">{t("test_date")} *</Label>
          <Input id="test_date" type="date" {...register("test_date")} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          {t("inbody_score")} & {t("weight")}
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field name="inbody_score" label={t("inbody_score")} />
          <Field name="weight" label={t("weight")} />
          <Field name="bmi" label={t("bmi")} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Body Composition
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field name="skeletal_muscle_mass" label={t("skeletal_muscle_mass")} />
          <Field name="body_fat_mass" label={t("body_fat_mass")} />
          <Field name="percent_body_fat" label={t("percent_body_fat")} />
          <Field name="total_body_water" label={t("total_body_water")} />
          <Field name="protein" label={t("protein")} />
          <Field name="minerals" label={t("minerals")} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Risk Metrics
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field name="visceral_fat_level" label={t("visceral_fat_level")} step="1" />
          <Field name="waist_hip_ratio" label={t("waist_hip_ratio")} step="0.001" />
          <Field name="basal_metabolic_rate" label={t("basal_metabolic_rate")} step="1" />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Control Data
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field name="target_weight" label={t("target_weight")} />
          <Field name="weight_control" label={t("weight_control")} />
          <Field name="fat_control" label={t("fat_control")} />
          <Field name="muscle_control" label={t("muscle_control")} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">{t("notes")}</Label>
        <Textarea id="notes" rows={2} {...register("notes")} />
      </div>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>{t("cancel" as never)}</Button>
        <Button type="submit" disabled={saving}>
          {saving ? t("saving") : t("save")}
        </Button>
      </div>
    </form>
  );
}
