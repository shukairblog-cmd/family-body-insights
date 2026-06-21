"use client";

import { useTranslations, useLocale } from "next-intl";
import { Bell, CheckCheck, AlertTriangle, TrendingDown, AlertCircle, Clock, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate } from "@/lib/utils";
import type { Notification } from "@/types";

const iconMap = {
  fat_increase: { Icon: TrendingDown, color: "text-yellow-500", bg: "bg-yellow-50 dark:bg-yellow-900/20" },
  muscle_decrease: { Icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-900/20" },
  visceral_risk: { Icon: AlertCircle, color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20" },
  overdue_test: { Icon: Clock, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
  goal_achieved: { Icon: Trophy, color: "text-secondary", bg: "bg-green-50 dark:bg-green-900/20" },
  general: { Icon: Bell, color: "text-primary", bg: "bg-primary/5" },
};

interface Props {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  limit?: number;
}

export function AlertsCenter({ notifications, onMarkRead, onMarkAllRead, limit = 5 }: Props) {
  const t = useTranslations("alerts");
  const locale = useLocale() as "en" | "ar";
  const displayed = notifications.slice(0, limit);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="h-4 w-4" />
            {t("title")}
          </CardTitle>
          {notifications.some((n) => !n.is_read) && (
            <Button variant="ghost" size="sm" onClick={onMarkAllRead} className="text-xs h-7">
              <CheckCheck className="h-3.5 w-3.5 me-1" />
              {t("mark_all_read")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-2 p-4 pt-0">
        {displayed.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">{t("no_alerts")}</p>
        ) : (
          displayed.map((notif) => {
            const { Icon, color, bg } = iconMap[notif.type] ?? iconMap.general;
            return (
              <div
                key={notif.id}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-lg transition-colors",
                  !notif.is_read ? "bg-primary/5 border border-primary/10" : "bg-muted/30"
                )}
              >
                <div className={cn("p-1.5 rounded-lg shrink-0", bg)}>
                  <Icon className={cn("h-4 w-4", color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {locale === "ar" ? notif.title_ar : notif.title_en}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                    {locale === "ar" ? notif.message_ar : notif.message_en}
                  </p>
                  <p className="text-xs text-muted-foreground/60 mt-1">
                    {formatDate(notif.created_at, locale)}
                  </p>
                </div>
                {!notif.is_read && (
                  <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => onMarkRead(notif.id)}>
                    <CheckCheck className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
