import { PageLayout } from "@/components/PageLayout";
import { KPICard } from "@/components/KPICard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Package, AlertTriangle, ClipboardList, Truck, TrendingUp, ArrowRightLeft, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardKPIs, fetchRecentActivity, fetchLowStockItems } from "@/api/dashboard";
import { fetchReceipts } from "@/api/receipts";
import { fetchDeliveries } from "@/api/deliveries";
import { fetchTransfers } from "@/api/transfers";
import { fetchAdjustments } from "@/api/adjustments";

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

  // Fetch summary data for each module
  const { data: recentReceipts } = useQuery({
    queryKey: ['recentReceipts'],
    queryFn: () => fetchReceipts().then(res => res.slice(0, 5)),
    staleTime: 30000, // 30 seconds
  });

  const { data: recentDeliveries } = useQuery({
    queryKey: ['recentDeliveries'],
    queryFn: () => fetchDeliveries().then(res => res.slice(0, 5)),
    staleTime: 30000,
  });

  const { data: recentTransfers } = useQuery({
    queryKey: ['recentTransfers'],
    queryFn: () => fetchTransfers().then(res => res.slice(0, 5)),
    staleTime: 30000,
  });

  const { data: recentAdjustments } = useQuery({
    queryKey: ['recentAdjustments'],
    queryFn: () => fetchAdjustments().then(res => res.slice(0, 5)),
    staleTime: 30000,
  });

  const isLoading = kpisLoading || recentActivityLoading || lowStockLoading;

  if (isLoading) {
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

        {/* KPI Cards Section */}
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

        {/* Module Summary Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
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
                        ) : activity.type === "Delivery" ? (
                          <Truck className="w-5 h-5 text-indigo-600" />
                        ) : activity.type === "Internal Transfer" ? (
                          <ArrowRightLeft className="w-5 h-5 text-indigo-600" />
                        ) : (
                          <Wrench className="w-5 h-5 text-indigo-600" />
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

          {/* Low Stock Alerts */}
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

        {/* Module Summaries */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Recent Receipts */}
          <Card className="border border-gray-200 bg-white rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Receipts</h3>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {recentReceipts?.map((receipt) => (
                  <div key={receipt.id} className="text-sm">
                    <div className="font-medium text-gray-900 truncate">{receipt.ref}</div>
                    <div className="text-gray-600">{receipt.supplier}</div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{receipt.items} items</span>
                      <StatusBadge status={receipt.status} size="sm" />
                    </div>
                  </div>
                ))}
                {(!recentReceipts || recentReceipts.length === 0) && (
                  <p className="text-gray-500 text-sm">No recent receipts</p>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Deliveries */}
          <Card className="border border-gray-200 bg-white rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Deliveries</h3>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {recentDeliveries?.map((delivery) => (
                  <div key={delivery.id} className="text-sm">
                    <div className="font-medium text-gray-900 truncate">{delivery.ref}</div>
                    <div className="text-gray-600">{delivery.customer}</div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{delivery.items} items</span>
                      <StatusBadge status={delivery.status} size="sm" />
                    </div>
                  </div>
                ))}
                {(!recentDeliveries || recentDeliveries.length === 0) && (
                  <p className="text-gray-500 text-sm">No recent deliveries</p>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Transfers */}
          <Card className="border border-gray-200 bg-white rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <ArrowRightLeft className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Transfers</h3>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {recentTransfers?.map((transfer) => (
                  <div key={transfer.id} className="text-sm">
                    <div className="font-medium text-gray-900 truncate">{transfer.ref}</div>
                    <div className="text-gray-600">{transfer.source} → {transfer.destination}</div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{transfer.items} items</span>
                      <StatusBadge status={transfer.status} size="sm" />
                    </div>
                  </div>
                ))}
                {(!recentTransfers || recentTransfers.length === 0) && (
                  <p className="text-gray-500 text-sm">No recent transfers</p>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Adjustments */}
          <Card className="border border-gray-200 bg-white rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Wrench className="w-5 h-5 text-orange-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Adjustments</h3>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {recentAdjustments?.map((adjustment) => (
                  <div key={adjustment.id} className="text-sm">
                    <div className="font-medium text-gray-900 truncate">{adjustment.ref}</div>
                    <div className="text-gray-600">{adjustment.product}</div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{adjustment.difference > 0 ? '+' : ''}{adjustment.difference}</span>
                      <StatusBadge status={adjustment.status} size="sm" />
                    </div>
                  </div>
                ))}
                {(!recentAdjustments || recentAdjustments.length === 0) && (
                  <p className="text-gray-500 text-sm">No recent adjustments</p>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}
