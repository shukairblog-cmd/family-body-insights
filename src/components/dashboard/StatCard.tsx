import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  iconColor?: string;
  bgColor?: string;
  trend?: "up" | "down" | "neutral";
  change?: string;
}

export function StatCard({ title, value, unit, icon: Icon, iconColor = "text-primary", bgColor = "bg-primary/10", trend, change }: StatCardProps) {
  return (
    <Card className="hover:shadow-card-hover transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-bold text-foreground">{value}</span>
              {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
            </div>
            {change && (
              <p className={cn("text-xs mt-1", trend === "up" ? "text-secondary" : trend === "down" ? "text-red-500" : "text-muted-foreground")}>
                {change}
              </p>
            )}
          </div>
          <div className={cn("p-2.5 rounded-xl", bgColor)}>
            <Icon className={cn("h-5 w-5", iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
