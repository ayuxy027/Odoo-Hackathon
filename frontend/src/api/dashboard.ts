import { authenticatedFetch, API_BASE } from './utils';

export interface DashboardKPIs {
  totalProducts: number;
  lowStockItems: number;
  outOfStockItems: number;
  pendingReceipts: number;
  pendingDeliveries: number;
  scheduledTransfers: number;
}

export interface RecentActivity {
  id: number;
  type: string;
  ref: string;
  items: number;
  status: string;
  date: string;
}

export interface LowStockItem {
  id: number;
  name: string;
  current: number;
  minimum: number;
  unit: string;
}

export async function fetchDashboardKPIs(): Promise<DashboardKPIs> {
  const response = await authenticatedFetch('/api/dashboard/kpis');
  if (!response.ok) {
    throw new Error("Failed to fetch dashboard KPIs");
  }
  return response.json();
}

export async function fetchRecentActivity(): Promise<RecentActivity[]> {
  const response = await authenticatedFetch('/api/dashboard/recent-activity');
  if (!response.ok) {
    throw new Error("Failed to fetch recent activity");
  }
  return response.json();
}

export async function fetchLowStockItems(): Promise<LowStockItem[]> {
  const response = await authenticatedFetch('/api/dashboard/low-stock-items');
  if (!response.ok) {
    throw new Error("Failed to fetch low stock items");
  }
  return response.json();
}
