import { authenticatedFetch, API_BASE } from './utils';

export interface MoveHistoryEntry {
  id: number;
  type: "Receipt" | "Delivery" | "Internal Transfer" | "Stock Adjustment";
  ref: string;
  product: string;
  quantity: number;
  source: string;
  destination: string;
  timestamp: string;
  user: string;
  status: "draft" | "waiting" | "ready" | "done";
}

export interface MoveHistoryFilters {
  type?: "Receipt" | "Delivery" | "Internal Transfer" | "Stock Adjustment";
  startDate?: string;
  endDate?: string;
  product?: string;
}

export async function fetchMoveHistory(filters?: MoveHistoryFilters): Promise<MoveHistoryEntry[]> {
  const params = new URLSearchParams();
  if (filters?.type) params.append("type", filters.type);
  if (filters?.startDate) params.append("startDate", filters.startDate);
  if (filters?.endDate) params.append("endDate", filters.endDate);
  if (filters?.product) params.append("product", filters.product);

  const url = `/api/move-history${params.toString() ? `?${params.toString()}` : ""}`;
  const response = await authenticatedFetch(url);
  if (!response.ok) {
    throw new Error("Failed to fetch move history");
  }
  return response.json();
}
