"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { Settings, Sun, Moon, Monitor, Bell, Globe, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useFamily } from "@/hooks/use-family";
import { useReports } from "@/hooks/use-reports";
import { exportFamilyPDF } from "@/lib/pdf-export";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { FamilyMember } from "@/types";

export default function SettingsPage() {
  const t = useTranslations("settings");
  const locale = useLocale() as "en" | "ar";
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const supabase = createClient();
  const [currentMember, setCurrentMember] = useState<FamilyMember | null>(null);
  const [familyName, setFamilyName] = useState("");
  const { family, members, refetch } = useFamily();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("family_members").select("*").eq("user_id", user.id).single()
        .then(({ data }) => setCurrentMember(data));
    });
  }, []);

  useEffect(() => {
    if (family) setFamilyName(family.family_name);
  }, [family]);

  const handleSaveFamilyName = async () => {
    if (!family) return;
    const { error } = await supabase.from("families").update({ family_name: familyName }).eq("id", family.id);
    if (error) { toast.error(error.message); return; }
    toast.success(t("saved"));
    refetch();
  };

  const handleExportFamily = async () => {
    if (!family || !members.length) return;
    const reportsMap: Record<string, Awaited<ReturnType<typeof supabase.from>>["data"]> = {};
    for (const m of members) {
      const { data } = await supabase.from("inbody_reports").select("*").eq("member_id", m.id).order("test_date", { ascending: false }).limit(5);
      reportsMap[m.id] = data ?? [];
    }
    await exportFamilyPDF(members, reportsMap as never, family.family_name, locale);
    toast.success("PDF exported!");
  };

  const themes = [
    { key: "light", icon: Sun, label: t("light") },
    { key: "dark", icon: Moon, label: t("dark") },
    { key: "system", icon: Monitor, label: t("system") },
  ];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">{t("title")}</h1>
      </div>

      {/* Theme */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sun className="h-4 w-4" /> {t("theme")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {themes.map(({ key, icon: Icon, label }) => (
              <Button
                key={key}
                variant={theme === key ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme(key)}
                className="gap-2 flex-1"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Language */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="h-4 w-4" /> {t("language")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {[{ key: "ar", label: "العربية" }, { key: "en", label: "English" }].map(({ key, label }) => (
              <Button
                key={key}
                variant={locale === key ? "default" : "outline"}
                size="sm"
                onClick={() => router.push(window.location.pathname.replace(`/${locale}/`, `/${key}/`))}
                className="flex-1"
              >
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Family settings (admin only) */}
      {currentMember?.role === "admin" && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t("family_name")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <Input
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleSaveFamilyName}>{t("save_settings")}</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Export */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Download className="h-4 w-4" /> Export
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={handleExportFamily} className="gap-2 w-full sm:w-auto">
            <Download className="h-4 w-4" />
            {currentMember?.role === "admin" ? "Export Family PDF" : "Export My Reports PDF"}
          </Button>
        </CardContent>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm text-muted-foreground">
            <p>Role: <strong>{currentMember?.role ?? "—"}</strong></p>
            <p>Name: <strong>{currentMember?.first_name_en ?? "—"}</strong></p>
          </div>
          <Separator />
          <Button
            variant="destructive"
            size="sm"
            onClick={async () => {
              await supabase.auth.signOut();
              router.push(`/${locale}/login`);
            }}
          >
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
