import { DashboardLayout } from "@/components/DashboardLayout";
import { KPICard } from "@/components/KPICard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Package, AlertTriangle, ClipboardList, Truck, ArrowUpDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const recentActivity = [
  { id: 1, type: "Receipt", ref: "RCP-2024-001", status: "done" as const, date: "2024-01-15", items: 12 },
  { id: 2, type: "Delivery", ref: "DEL-2024-045", status: "ready" as const, date: "2024-01-15", items: 8 },
  { id: 3, type: "Receipt", ref: "RCP-2024-002", status: "waiting" as const, date: "2024-01-14", items: 25 },
  { id: 4, type: "Delivery", ref: "DEL-2024-046", status: "done" as const, date: "2024-01-14", items: 5 },
];

const lowStockItems = [
  { name: "Steel Rods 6mm", current: 15, minimum: 50, unit: "pcs" },
  { name: "Cement Bags", current: 8, minimum: 20, unit: "bags" },
  { name: "Paint White 5L", current: 3, minimum: 10, unit: "cans" },
];

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary animate-fade-in">
              Dashboard
              <span className="decorative-underline ml-2 text-rose/60">Overview</span>
            </h1>
            <p className="text-muted-foreground mt-1">Real-time inventory overview</p>
          </div>
          <Button className="bg-primary hover:bg-primary-dark text-primary-foreground px-4 py-2 rounded-lg shadow-matte-md transition-all hover:scale-[1.02]">
            <TrendingUp className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Total Products"
            value="1,247"
            icon={Package}
            trend={{ value: "12%", isPositive: true }}
            variant="default"
          />
          <KPICard
            title="Low Stock Items"
            value="23"
            icon={AlertTriangle}
            trend={{ value: "3", isPositive: false }}
            variant="warning"
          />
          <KPICard
            title="Pending Receipts"
            value="8"
            icon={ClipboardList}
            variant="default"
          />
          <KPICard
            title="Pending Deliveries"
            value="12"
            icon={Truck}
            variant="success"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border border-border bg-card rounded-xl shadow-matte-md animate-fade-in-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">
                  Recent Activity
                  <span className="decorative-underline-dotted ml-2 text-rose/50 text-sm font-normal">Latest</span>
                </h2>
                <Button variant="ghost" size="sm" className="hover:bg-accent hover:text-accent-foreground">View All</Button>
              </div>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted hover:bg-muted/80 transition-all border border-border shadow-matte"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shadow-matte">
                        {activity.type === "Receipt" ? (
                          <ClipboardList className="w-5 h-5 text-primary" />
                        ) : (
                          <Truck className="w-5 h-5 text-primary" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{activity.ref}</p>
                        <p className="text-sm text-muted-foreground">{activity.items} items</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={activity.status} />
                      <p className="text-xs text-muted-foreground mt-1">{activity.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="border border-border bg-card rounded-xl shadow-matte-md animate-fade-in-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">
                  Low Stock Alerts
                  <span className="decorative-underline-dashed ml-2 text-rose/60 text-sm font-normal">Critical</span>
                </h2>
                <Button variant="ghost" size="sm" className="hover:bg-accent hover:text-accent-foreground">View All</Button>
              </div>
              <div className="space-y-4">
                {lowStockItems.map((item, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-rose/30 bg-rose-light hover:bg-rose-muted transition-all shadow-matte"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-foreground">{item.name}</p>
                      <StatusBadge status="low" />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>Current: {item.current} {item.unit}</span>
                      <span>•</span>
                      <span>Min: {item.minimum} {item.unit}</span>
                    </div>
                    <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden border border-border/50">
                      <div
                        className="h-full bg-rose transition-all"
                        style={{ width: `${(item.current / item.minimum) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
