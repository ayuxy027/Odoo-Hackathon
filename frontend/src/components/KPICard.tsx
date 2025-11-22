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
    default: "bg-primary/5 border-primary/20",
    success: "bg-success/5 border-success/20",
    warning: "bg-warning/5 border-warning/20",
    destructive: "bg-destructive/5 border-destructive/20",
  };

  const iconStyles = {
    default: "bg-primary text-primary-foreground shadow-matte-md",
    success: "bg-success text-white shadow-matte-md",
    warning: "bg-warning text-warning-foreground shadow-matte-md",
    destructive: "bg-destructive text-white shadow-matte-md",
  };

  return (
    <Card
      className={`relative overflow-hidden transition-all duration-300 hover:shadow-matte-lg hover:-translate-y-0.5 border ${variantStyles[variant]} group`}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl ${iconStyles[variant]} flex items-center justify-center transition-transform group-hover:scale-105`}>
            <Icon className="w-6 h-6" />
          </div>
          {trend && (
            <span className={`text-sm font-medium ${trend.isPositive ? 'text-success' : 'text-destructive'} decorative-underline-dashed`}>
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
