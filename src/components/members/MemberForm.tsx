"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FamilyMember, FamilyMemberInsert } from "@/types";

const schema = z.object({
  first_name_ar: z.string().min(1),
  first_name_en: z.string().min(1),
  gender: z.enum(["male", "female"]),
  birth_date: z.string().optional(),
  height_cm: z.coerce.number().optional(),
  role: z.enum(["admin", "member"]),
});

type FormData = z.infer<typeof schema>;

interface Props {
  familyId: string;
  defaultValues?: Partial<FamilyMember>;
  onSubmit: (data: FamilyMemberInsert) => Promise<void>;
  onCancel: () => void;
}

export function MemberForm({ familyId, defaultValues, onSubmit, onCancel }: Props) {
  const t = useTranslations("members");
  const tc = useTranslations("common");
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name_ar: defaultValues?.first_name_ar ?? "",
      first_name_en: defaultValues?.first_name_en ?? "",
      gender: defaultValues?.gender ?? "male",
      birth_date: defaultValues?.birth_date ?? "",
      height_cm: defaultValues?.height_cm ?? undefined,
      role: defaultValues?.role ?? "member",
    },
  });

  const gender = watch("gender");
  const role = watch("role");

  const onFormSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      await onSubmit({
        family_id: familyId,
        first_name_ar: data.first_name_ar,
        first_name_en: data.first_name_en,
        gender: data.gender,
        birth_date: data.birth_date || null,
        height_cm: data.height_cm ?? null,
        role: data.role,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="first_name_ar">{t("name_ar")} *</Label>
          <Input id="first_name_ar" {...register("first_name_ar")} dir="rtl" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="first_name_en">{t("name_en")} *</Label>
          <Input id="first_name_en" {...register("first_name_en")} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>{t("gender")} *</Label>
          <Select value={gender} onValueChange={(v) => setValue("gender", v as "male" | "female")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="male">{t("male")}</SelectItem>
              <SelectItem value="female">{t("female")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>{t("role")} *</Label>
          <Select value={role} onValueChange={(v) => setValue("role", v as "admin" | "member")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">{t("admin")}</SelectItem>
              <SelectItem value="member">{t("member")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="birth_date">{t("birth_date")}</Label>
          <Input id="birth_date" type="date" {...register("birth_date")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="height_cm">{t("height")}</Label>
          <Input id="height_cm" type="number" step="0.1" {...register("height_cm")} />
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>{tc("cancel")}</Button>
        <Button type="submit" disabled={saving}>
          {saving ? tc("loading") : tc("save")}
        </Button>
      </div>
    </form>
  );
}
