"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { GoalInsert } from "@/types";

const schema = z.object({
  target_weight: z.coerce.number().optional(),
  target_pbf: z.coerce.number().optional(),
  target_smm: z.coerce.number().optional(),
  target_date: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  memberId: string;
  onSubmit: (data: GoalInsert) => Promise<void>;
  onCancel: () => void;
}

export function GoalForm({ memberId, onSubmit, onCancel }: Props) {
  const t = useTranslations("goals");
  const tc = useTranslations("common");
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onFormSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      await onSubmit({
        member_id: memberId,
        target_weight: data.target_weight ?? null,
        target_pbf: data.target_pbf ?? null,
        target_smm: data.target_smm ?? null,
        target_date: data.target_date || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="target_weight">{t("target_weight")}</Label>
          <Input id="target_weight" type="number" step="0.1" {...register("target_weight")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="target_pbf">{t("target_pbf")}</Label>
          <Input id="target_pbf" type="number" step="0.1" {...register("target_pbf")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="target_smm">{t("target_smm")}</Label>
          <Input id="target_smm" type="number" step="0.1" {...register("target_smm")} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="target_date">{t("target_date")}</Label>
        <Input id="target_date" type="date" {...register("target_date")} />
      </div>
      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>{tc("cancel")}</Button>
        <Button type="submit" disabled={saving}>
          {saving ? tc("loading") : t("save")}
        </Button>
      </div>
    </form>
  );
}
