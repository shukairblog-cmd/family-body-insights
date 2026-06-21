"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, FileText, BarChart3,
  Target, Upload, Settings, Activity
} from "lucide-react";

const navItems = [
  { key: "dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { key: "members", icon: Users, path: "/members" },
  { key: "reports", icon: FileText, path: "/reports" },
  { key: "comparison", icon: BarChart3, path: "/comparison" },
  { key: "goals", icon: Target, path: "/goals" },
  { key: "import", icon: Upload, path: "/import" },
  { key: "settings", icon: Settings, path: "/settings" },
];

export function Sidebar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <aside className={cn(
      "fixed top-0 h-full w-64 bg-primary text-white flex flex-col z-30",
      locale === "ar" ? "right-0" : "left-0"
    )}>
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-white/10">
        <Activity className="h-7 w-7 text-secondary" />
        <span className="font-bold text-lg leading-tight">FamilyBody<br />Insights</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map(({ key, icon: Icon, path }) => {
          const href = `/${locale}${path}`;
          const active = pathname.includes(path);
          return (
            <Link
              key={key}
              href={href}
              className={cn(
                "flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors",
                "hover:bg-white/10",
                active && "bg-white/15 text-white border-r-2 border-secondary"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{t(key as keyof typeof navItems[0])}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/10 text-xs text-white/50 text-center">
        FamilyBody Insights v1.0
      </div>
    </aside>
  );
}
