"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { Plus, User2, Calendar, Ruler, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MemberForm } from "@/components/members/MemberForm";
import { useFamily } from "@/hooks/use-family";
import { createClient } from "@/lib/supabase/client";
import { calcAge, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { FamilyMemberInsert } from "@/types";

export default function MembersPage() {
  const t = useTranslations("members");
  const locale = useLocale() as "en" | "ar";
  const { family, members, loading, refetch } = useFamily();
  const [showForm, setShowForm] = useState(false);
  const supabase = createClient();

  const handleAdd = async (data: FamilyMemberInsert) => {
    const { error } = await supabase.from("family_members").insert(data);
    if (error) { toast.error(error.message); return; }
    toast.success(t("add_member") + " ✓");
    setShowForm(false);
    refetch();
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">{t("title")}</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="h-4 w-4" /> {t("add_member")}
        </Button>
      </div>

      {showForm && family && (
        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold mb-4">{t("add_member")}</h2>
            <MemberForm
              familyId={family.id}
              onSubmit={handleAdd}
              onCancel={() => setShowForm(false)}
            />
          </CardContent>
        </Card>
      )}

      {members.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">{t("no_members")}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => {
            const name = locale === "ar" ? member.first_name_ar : member.first_name_en;
            const age = calcAge(member.birth_date);
            return (
              <Card key={member.id} className="hover:shadow-card-hover transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
                        <User2 className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">{name}</p>
                        <p className="text-xs text-muted-foreground">{t(member.gender as "male" | "female")}</p>
                      </div>
                    </div>
                    <Badge variant={member.role === "admin" ? "default" : "outline"} className="text-xs">
                      {t(member.role as "admin" | "member")}
                    </Badge>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    {age && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{age} {locale === "ar" ? "سنة" : "years"}</span>
                      </div>
                    )}
                    {member.height_cm && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Ruler className="h-3.5 w-3.5" />
                        <span>{member.height_cm} cm</span>
                      </div>
                    )}
                  </div>

                  <Link href={`/${locale}/reports?member=${member.id}`}>
                    <Button variant="outline" size="sm" className="w-full mt-4 gap-2 h-8">
                      <FileText className="h-3.5 w-3.5" />
                      {t("view_profile")}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
