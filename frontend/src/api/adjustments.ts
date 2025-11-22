const API_BASE = import.meta.env.VITE_API_URL;

export interface StockAdjustment {
  id: number;
  ref: string;
  product: string;
  sku: string;
  location: string;
  oldQty: number;
  newQty: number;
  difference: number;
  reason: string;
  status: "draft" | "waiting" | "ready" | "done";
  date: string;
}

export interface CreateAdjustmentRequest {
  productId: number;
  location: string;
  oldQty: number;
  newQty: number;
  reason: string;
}

export interface UpdateAdjustmentRequest {
  productId?: number;
  location?: string;
  oldQty?: number;
  newQty?: number;
  reason?: string;
  status?: "draft" | "waiting" | "ready" | "done";
}

export async function fetchAdjustments(): Promise<StockAdjustment[]> {
  const response = await fetch(`${API_BASE}/api/adjustments`);
  if (!response.ok) {
    throw new Error("Failed to fetch adjustments");
  }
  return response.json();
}

export async function createAdjustment(data: CreateAdjustmentRequest): Promise<StockAdjustment> {
  const response = await fetch(`${API_BASE}/api/adjustments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to create adjustment");
  }
  return response.json();
}

export async function updateAdjustment(id: number, data: UpdateAdjustmentRequest): Promise<StockAdjustment> {
  const response = await fetch(`${API_BASE}/api/adjustments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update adjustment");
  }
  return response.json();
}

export async function deleteAdjustment(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/api/adjustments/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete adjustment");
  }
}

export async function validateAdjustment(id: number): Promise<StockAdjustment> {
  const response = await fetch(`${API_BASE}/api/adjustments/${id}/validate`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error("Failed to validate adjustment");
  }
  return response.json();
}

