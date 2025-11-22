import { PageLayout } from "@/components/PageLayout";
import { KPICard } from "@/components/KPICard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Package, AlertTriangle, ClipboardList, Truck, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardKPIs, fetchRecentActivity, fetchLowStockItems } from "@/api/dashboard";

export default function Dashboard() {
  const { data: kpis, isLoading: kpisLoading, error: kpisError } = useQuery({
    queryKey: ['dashboardKPIs'],
    queryFn: fetchDashboardKPIs,
  });

  const { data: recentActivity, isLoading: recentActivityLoading, error: recentActivityError } = useQuery({
    queryKey: ['recentActivity'],
    queryFn: fetchRecentActivity,
  });

  const { data: lowStockItems, isLoading: lowStockLoading, error: lowStockError } = useQuery({
    queryKey: ['lowStockItems'],
    queryFn: fetchLowStockItems,
  });

  if (kpisLoading || recentActivityLoading || lowStockLoading) {
    return <div className="flex justify-center items-center h-screen">Loading dashboard...</div>;
  }

  if (kpisError || recentActivityError || lowStockError) {
    return <div className="flex justify-center items-center h-screen">
      Error loading dashboard: {kpisError?.message || recentActivityError?.message || lowStockError?.message}
    </div>;
  }

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 animate-fade-in">
              Dashboard Overview
            </h1>
            <p className="text-gray-600 mt-2">Real-time inventory overview</p>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]">
            <TrendingUp className="w-5 h-5 mr-2" />
            Generate Report
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Total Products"
            value={kpis?.totalProducts?.toString() || "0"}
            icon={Package}
            trend={{ value: "12%", isPositive: true }}
            variant="default"
          />
          <KPICard
            title="Low Stock Items"
            value={kpis?.lowStockItems?.toString() || "0"}
            icon={AlertTriangle}
            trend={{ value: "3", isPositive: false }}
            variant="warning"
          />
          <KPICard
            title="Pending Receipts"
            value={kpis?.pendingReceipts?.toString() || "0"}
            icon={ClipboardList}
            variant="default"
          />
          <KPICard
            title="Pending Deliveries"
            value={kpis?.pendingDeliveries?.toString() || "0"}
            icon={Truck}
            variant="success"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border border-gray-200 bg-white rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Recent Activity
                </h2>
                <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">View All</Button>
              </div>
              <div className="space-y-4">
                {recentActivity?.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-all border border-gray-200"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center border border-indigo-200">
                        {activity.type === "Receipt" ? (
                          <ClipboardList className="w-5 h-5 text-indigo-600" />
                        ) : (
                          <Truck className="w-5 h-5 text-indigo-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{activity.ref}</p>
                        <p className="text-sm text-gray-600">{activity.items} items</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={activity.status} />
                      <p className="text-xs text-gray-500 mt-1">{activity.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="border border-gray-200 bg-white rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Low Stock Alerts
                </h2>
                <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">View All</Button>
              </div>
              <div className="space-y-4">
                {lowStockItems?.map((item, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <StatusBadge status="low" />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>Current: {item.current} {item.unit}</span>
                      <span>•</span>
                      <span>Min: {item.minimum} {item.unit}</span>
                    </div>
                    <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-500 transition-all"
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
    </PageLayout>
  );
}
