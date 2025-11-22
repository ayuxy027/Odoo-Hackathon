import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  variant?: "default" | "success" | "warning" | "destructive";
}

export function KPICard({ title, value, icon: Icon, trend, variant = "default" }: KPICardProps) {
  const variantStyles = {
    default: "from-sky-100 to-sky-50 border-sky-200",
    success: "from-emerald-100 to-emerald-50 border-emerald-200",
    warning: "from-amber-100 to-amber-50 border-amber-200",
    destructive: "from-rose-100 to-rose-50 border-rose-200",
  };

  const iconStyles = {
    default: "bg-sky-600 text-white",
    success: "bg-emerald-600 text-white",
    warning: "bg-amber-500 text-white",
    destructive: "bg-rose-600 text-white",
  };

  return (
    <Card
      className={`relative overflow-hidden transition-transform duration-200 hover:shadow-lg hover:-translate-y-0.5 bg-gradient-to-br border ${variantStyles[variant]}`}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl ${iconStyles[variant]} flex items-center justify-center shadow-md`}>
            <Icon className="w-6 h-6" />
          </div>
          {trend && (
            <span className={`text-sm font-medium ${trend.isPositive ? 'text-success' : 'text-destructive'}`}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}
            </span>
          )}
        </div>
        <h3 className="text-sm font-medium text-muted-foreground mb-1">{title}</h3>
        <p className="text-3xl font-bold text-foreground">{value}</p>
      </div>
    </Card>
  );
}
