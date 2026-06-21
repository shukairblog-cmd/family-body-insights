import Link from "next/link";
import { useTranslations } from "next-intl";
import { getLocale } from "next-intl/server";
import { Activity, BarChart3, Brain, Bell, Target, FileDown, ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";

export default async function LandingPage() {
  const locale = await getLocale();

  return (
    <LandingContent locale={locale} />
  );
}

function LandingContent({ locale }: { locale: string }) {
  const t = useTranslations("landing");

  const features = [
    { icon: Activity, title: t("feature_1_title"), desc: t("feature_1_desc"), color: "text-primary", bg: "bg-primary/10" },
    { icon: BarChart3, title: t("feature_2_title"), desc: t("feature_2_desc"), color: "text-secondary", bg: "bg-secondary/10" },
    { icon: Brain, title: t("feature_3_title"), desc: t("feature_3_desc"), color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20" },
    { icon: Bell, title: t("feature_4_title"), desc: t("feature_4_desc"), color: "text-accent", bg: "bg-accent/10" },
    { icon: Target, title: t("feature_5_title"), desc: t("feature_5_desc"), color: "text-secondary", bg: "bg-secondary/10" },
    { icon: FileDown, title: t("feature_6_title"), desc: t("feature_6_desc"), color: "text-primary", bg: "bg-primary/10" },
  ];

  const steps = [t("step_1"), t("step_2"), t("step_3"), t("step_4")];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">FamilyBody Insights</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <LanguageSwitcher />
            <Button asChild size="sm">
              <Link href={`/${locale}/login`}>{t("sign_in")}</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-600 to-primary-700 text-white py-24 px-4">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm mb-6">
            <Activity className="h-4 w-4" />
            <span>Smart Family Health Tracking</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6">
            {t("hero_title")}
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
            {t("hero_subtitle")}
          </p>
          <Button asChild size="lg" variant="accent" className="rounded-full px-8 text-base font-semibold shadow-xl">
            <Link href={`/${locale}/login`}>
              {t("cta")}
              <ArrowRight className="h-5 w-5 ms-2" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">{t("features_title")}</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
            {t("hero_subtitle")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color, bg }) => (
              <Card key={title} className="hover:shadow-card-hover transition-shadow">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center mb-4`}>
                    <Icon className={`h-6 w-6 ${color}`} />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">{t("how_title")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-white font-bold text-xl flex items-center justify-center mx-auto mb-4">
                  {i + 1}
                </div>
                <p className="text-sm font-medium">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-secondary text-white text-center">
        <h2 className="text-3xl font-bold mb-4">{t("cta")}</h2>
        <Button asChild size="lg" className="bg-white text-secondary hover:bg-white/90 font-semibold rounded-full px-8">
          <Link href={`/${locale}/login`}>{t("sign_in")}</Link>
        </Button>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} FamilyBody Insights. All rights reserved.
      </footer>
    </div>
  );
}
