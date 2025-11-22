import { PageLayout } from "@/components/PageLayout";
import { KPICard } from "@/components/KPICard";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusDropdown } from "@/components/StatusDropdown";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Package, AlertTriangle, ClipboardList, Truck, TrendingUp, ArrowRightLeft, Wrench,
  RefreshCw, Filter, Calendar, MoreVertical, ExternalLink, ChevronDown
} from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchDashboardKPIs, fetchRecentActivity, fetchLowStockItems } from "@/api/dashboard";
import { fetchReceipts, updateReceipt } from "@/api/receipts";
import { fetchDeliveries, updateDelivery } from "@/api/deliveries";
import { fetchTransfers, updateTransfer } from "@/api/transfers";
import { fetchAdjustments, updateAdjustment } from "@/api/adjustments";
import { updateProductStock } from "@/api/products";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [timeFilter, setTimeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingStockId, setEditingStockId] = useState<number | null>(null);
  const [stockValue, setStockValue] = useState<number>(0);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const { data: kpis, isLoading: kpisLoading, error: kpisError, refetch: refetchKPIs } = useQuery({
    queryKey: ['dashboardKPIs'],
    queryFn: fetchDashboardKPIs,
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  const { data: recentActivity, isLoading: recentActivityLoading, error: recentActivityError, refetch: refetchActivity } = useQuery({
    queryKey: ['recentActivity'],
    queryFn: fetchRecentActivity,
    refetchInterval: 30000,
  });

  const { data: lowStockItems, isLoading: lowStockLoading, error: lowStockError, refetch: refetchLowStock } = useQuery({
    queryKey: ['lowStockItems'],
    queryFn: fetchLowStockItems,
    refetchInterval: 30000,
  });

  // Fetch summary data for each module
  const { data: recentReceipts, refetch: refetchReceipts } = useQuery({
    queryKey: ['recentReceipts'],
    queryFn: () => fetchReceipts().then(res => res.slice(0, 5)),
    staleTime: 30000,
  });

  const { data: recentDeliveries, refetch: refetchDeliveries } = useQuery({
    queryKey: ['recentDeliveries'],
    queryFn: () => fetchDeliveries().then(res => res.slice(0, 5)),
    staleTime: 30000,
  });

  const { data: recentTransfers, refetch: refetchTransfers } = useQuery({
    queryKey: ['recentTransfers'],
    queryFn: () => fetchTransfers().then(res => res.slice(0, 5)),
    staleTime: 30000,
  });

  const { data: recentAdjustments, refetch: refetchAdjustments } = useQuery({
    queryKey: ['recentAdjustments'],
    queryFn: () => fetchAdjustments().then(res => res.slice(0, 5)),
    staleTime: 30000,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ type, id, status }: { type: string; id: number; status: string }) => {
      const statusValue = status as "draft" | "waiting" | "ready" | "done" | "canceled";
      switch (type) {
        case 'receipt':
          return updateReceipt(id, { status: statusValue });
        case 'delivery':
          return updateDelivery(id, { status: statusValue });
        case 'transfer':
          return updateTransfer(id, { status: statusValue });
        case 'adjustment':
          return updateAdjustment(id, { status: statusValue });
        default:
          throw new Error('Unknown type');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
      queryClient.invalidateQueries({ queryKey: ['recentActivity'] });
      queryClient.invalidateQueries({ queryKey: ['recentReceipts'] });
      queryClient.invalidateQueries({ queryKey: ['recentDeliveries'] });
      queryClient.invalidateQueries({ queryKey: ['recentTransfers'] });
      queryClient.invalidateQueries({ queryKey: ['recentAdjustments'] });
      toast({
        title: "Success",
        description: "Status updated successfully",
      });
    },
    onError: (error: unknown) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update status",
        variant: "destructive",
      });
    },
  });

  const stockMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) => updateProductStock(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lowStockItems'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
      setEditingStockId(null);
      toast({
        title: "Success",
        description: "Stock updated successfully",
      });
    },
    onError: (error: unknown) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update stock",
        variant: "destructive",
      });
    },
  });

  const handleRefresh = () => {
    refetchKPIs();
    refetchActivity();
    refetchLowStock();
    refetchReceipts();
    refetchDeliveries();
    refetchTransfers();
    refetchAdjustments();
    toast({
      title: "Refreshed",
      description: "Dashboard data updated",
    });
  };

  const handleStatusChange = (type: string, id: number, newStatus: "draft" | "waiting" | "ready" | "done" | "canceled") => {
    statusMutation.mutate({ type, id, status: newStatus });
  };

  const handleStockEdit = (item: { id: number; current: number }) => {
    setEditingStockId(item.id);
    setStockValue(item.current);
  };

  const handleStockSave = (id: number) => {
    if (stockValue < 0) {
      toast({
        title: "Error",
        description: "Stock cannot be negative",
        variant: "destructive",
      });
      return;
    }
    stockMutation.mutate({ id, quantity: stockValue });
  };

  const filteredActivity = recentActivity?.filter((activity) => {
    if (statusFilter !== "all" && activity.status !== statusFilter) return false;
    return true;
  }) || [];

  const isLoading = kpisLoading || recentActivityLoading || lowStockLoading;

  if (isLoading) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center h-screen">
          <div className="text-gray-600">Loading dashboard...</div>
        </div>
      </PageLayout>
    );
  }

  if (kpisError || recentActivityError || lowStockError) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center h-screen">
          <div className="text-red-600">
            Error loading dashboard: {(kpisError as Error)?.message || (recentActivityError as Error)?.message || (lowStockError as Error)?.message}
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="space-y-8">
        {/* Header with Filters */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 animate-fade-in">
              Dashboard Overview
            </h1>
            <p className="text-gray-600 mt-2">Real-time inventory overview</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Time Filter Dropdown */}
            <div className="relative">
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none pr-8"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
              <Calendar className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Status Filter Dropdown */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none pr-8"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="waiting">Waiting</option>
                <option value="ready">Ready</option>
                <option value="done">Done</option>
              </select>
              <Filter className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Refresh Button */}
            <Button
              variant="outline"
              onClick={handleRefresh}
              className="gap-2 border-gray-200 hover:bg-gray-50"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>

            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]">
              <TrendingUp className="w-5 h-5 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>

        {/* KPI Cards Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link to="/products">
            <KPICard
              title="Total Products"
              value={kpis?.totalProducts?.toString() || "0"}
              icon={Package}
              trend={{ value: "12%", isPositive: true }}
              variant="default"
            />
          </Link>
          <Link to="/products">
            <KPICard
              title="Low Stock Items"
              value={kpis?.lowStockItems?.toString() || "0"}
              icon={AlertTriangle}
              trend={{ value: kpis?.lowStockItems?.toString() || "0", isPositive: false }}
              variant="warning"
            />
          </Link>
          <Link to="/receipts">
            <KPICard
              title="Pending Receipts"
              value={kpis?.pendingReceipts?.toString() || "0"}
              icon={ClipboardList}
              variant="default"
            />
          </Link>
          <Link to="/deliveries">
            <KPICard
              title="Pending Deliveries"
              value={kpis?.pendingDeliveries?.toString() || "0"}
              icon={Truck}
              variant="success"
            />
          </Link>
        </div>

        {/* Module Summary Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Recent Activity
                </h2>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900" asChild>
                    <Link to="/move-history">View All</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedSection(expandedSection === 'activity' ? null : 'activity')}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    {expandedSection === 'activity' ? 'Collapse' : 'Expand'}
                    <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${expandedSection === 'activity' ? 'rotate-180' : ''}`} />
                  </Button>
                </div>
              </div>
              <div className="space-y-4">
                {filteredActivity.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No recent activity</p>
                ) : (
                  filteredActivity.slice(0, expandedSection === 'activity' ? 10 : 5).map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-all border border-gray-200 group"
                    >
                      <div className="flex items-center gap-4 flex-1">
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
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{activity.ref}</p>
                          <p className="text-sm text-gray-600">{activity.items} items • {activity.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusDropdown
                          currentStatus={activity.status as "draft" | "waiting" | "ready" | "done" | "canceled"}
                          onStatusChange={(newStatus) => {
                            const type = activity.type.toLowerCase().replace(' ', '');
                            handleStatusChange(type, activity.id, newStatus);
                          }}
                          disabled={activity.status === 'done'}
                        />
                        <div className="relative group-hover:opacity-100 opacity-0 transition-opacity">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>

          {/* Low Stock Alerts */}
          <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Low Stock Alerts
                </h2>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900" asChild>
                    <Link to="/products">View All</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedSection(expandedSection === 'lowstock' ? null : 'lowstock')}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    {expandedSection === 'lowstock' ? 'Collapse' : 'Expand'}
                    <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${expandedSection === 'lowstock' ? 'rotate-180' : ''}`} />
                  </Button>
                </div>
              </div>
              <div className="space-y-4">
                {lowStockItems?.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No low stock items</p>
                ) : (
                  lowStockItems.slice(0, expandedSection === 'lowstock' ? 10 : 5).map((item, index: number) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 transition-all group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <StatusBadge status="low" />
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                        {editingStockId === item.id ? (
                          <div className="flex items-center gap-2 flex-1">
                            <Input
                              type="number"
                              min="0"
                              value={stockValue}
                              onChange={(e) => setStockValue(Number(e.target.value))}
                              className="w-24 text-sm"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleStockSave(item.id);
                                if (e.key === "Escape") setEditingStockId(null);
                              }}
                              autoFocus
                            />
                            <Button
                              size="sm"
                              onClick={() => handleStockSave(item.id)}
                              className="bg-green-600 hover:bg-green-700 text-white h-7 px-2"
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingStockId(null)}
                              className="h-7 px-2"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <>
                            <span>Current: <button onClick={() => handleStockEdit(item)} className="font-medium hover:text-indigo-600 transition-colors">{item.current} {item.unit}</button></span>
                            <span>•</span>
                            <span>Min: {item.minimum} {item.unit}</span>
                          </>
                        )}
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-500 transition-all"
                          style={{ width: `${Math.min((item.current / item.minimum) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Module Summaries */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Recent Receipts */}
          <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <ClipboardList className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Receipts</h3>
                </div>
                <Link to="/receipts">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {recentReceipts?.map((receipt) => (
                  <div key={receipt.id} className="text-sm p-2 rounded-lg hover:bg-gray-50 transition-colors group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-medium text-gray-900 truncate">{receipt.ref}</div>
                      <StatusDropdown
                        currentStatus={receipt.status}
                        onStatusChange={(newStatus) => handleStatusChange('receipt', receipt.id, newStatus)}
                        disabled={receipt.status === 'done'}
                      />
                    </div>
                    <div className="text-gray-600 text-xs truncate">{receipt.supplier}</div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>{receipt.items} items</span>
                      <span>{receipt.date}</span>
                    </div>
                  </div>
                ))}
                {(!recentReceipts || recentReceipts.length === 0) && (
                  <p className="text-gray-500 text-sm text-center py-4">No recent receipts</p>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Deliveries */}
          <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                    <Truck className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Deliveries</h3>
                </div>
                <Link to="/deliveries">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {recentDeliveries?.map((delivery) => (
                  <div key={delivery.id} className="text-sm p-2 rounded-lg hover:bg-gray-50 transition-colors group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-medium text-gray-900 truncate">{delivery.ref}</div>
                      <StatusDropdown
                        currentStatus={delivery.status}
                        onStatusChange={(newStatus) => handleStatusChange('delivery', delivery.id, newStatus)}
                        disabled={delivery.status === 'done'}
                      />
                    </div>
                    <div className="text-gray-600 text-xs truncate">{delivery.customer}</div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>{delivery.items} items</span>
                      <span>{delivery.date}</span>
                    </div>
                  </div>
                ))}
                {(!recentDeliveries || recentDeliveries.length === 0) && (
                  <p className="text-gray-500 text-sm text-center py-4">No recent deliveries</p>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Transfers */}
          <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                    <ArrowRightLeft className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Transfers</h3>
                </div>
                <Link to="/internal-transfers">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {recentTransfers?.map((transfer) => (
                  <div key={transfer.id} className="text-sm p-2 rounded-lg hover:bg-gray-50 transition-colors group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-medium text-gray-900 truncate">{transfer.ref}</div>
                      <StatusDropdown
                        currentStatus={transfer.status}
                        onStatusChange={(newStatus) => handleStatusChange('transfer', transfer.id, newStatus)}
                        disabled={transfer.status === 'done'}
                      />
                    </div>
                    <div className="text-gray-600 text-xs truncate">{transfer.source} → {transfer.destination}</div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>{transfer.items} items</span>
                      <span>{transfer.date}</span>
                    </div>
                  </div>
                ))}
                {(!recentTransfers || recentTransfers.length === 0) && (
                  <p className="text-gray-500 text-sm text-center py-4">No recent transfers</p>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Adjustments */}
          <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg animate-fade-in-up">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                    <Wrench className="w-5 h-5 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Adjustments</h3>
                </div>
                <Link to="/stock-adjustments">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {recentAdjustments?.map((adjustment) => (
                  <div key={adjustment.id} className="text-sm p-2 rounded-lg hover:bg-gray-50 transition-colors group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-medium text-gray-900 truncate">{adjustment.ref}</div>
                      <StatusDropdown
                        currentStatus={adjustment.status}
                        onStatusChange={(newStatus) => handleStatusChange('adjustment', adjustment.id, newStatus)}
                        disabled={adjustment.status === 'done'}
                      />
                    </div>
                    <div className="text-gray-600 text-xs truncate">{adjustment.product}</div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span className={adjustment.difference > 0 ? "text-green-600" : "text-red-600"}>
                        {adjustment.difference > 0 ? '+' : ''}{adjustment.difference}
                      </span>
                      <span>{adjustment.date}</span>
                    </div>
                  </div>
                ))}
                {(!recentAdjustments || recentAdjustments.length === 0) && (
                  <p className="text-gray-500 text-sm text-center py-4">No recent adjustments</p>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}
