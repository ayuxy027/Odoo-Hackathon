const API_BASE = import.meta.env.VITE_API_URL;

export interface Receipt {
  id: number;
  ref: string;
  supplier: string;
  date: string;
  items: number;
  status: "draft" | "waiting" | "ready" | "done";
}

export interface CreateReceiptRequest {
  supplier: string;
  items: Array<{ productId: number; quantity: number; unitPrice?: number }>;
  remarks?: string;
}

export interface UpdateReceiptRequest {
  supplier?: string;
  items?: Array<{ productId: number; quantity: number; unitPrice?: number }>;
  remarks?: string;
  status?: "draft" | "waiting" | "ready" | "done";
}

export async function fetchReceipts(): Promise<Receipt[]> {
  const response = await fetch(`${API_BASE}/api/receipts`);
  if (!response.ok) {
    throw new Error("Failed to fetch receipts");
  }
  return response.json();
}

export async function fetchReceipt(id: number): Promise<Receipt> {
  const response = await fetch(`${API_BASE}/api/receipts/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch receipt");
  }
  return response.json();
}

export async function createReceipt(data: CreateReceiptRequest): Promise<Receipt> {
  const response = await fetch(`${API_BASE}/api/receipts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to create receipt");
  }
  return response.json();
}

export async function updateReceipt(id: number, data: UpdateReceiptRequest): Promise<Receipt> {
  const response = await fetch(`${API_BASE}/api/receipts/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update receipt");
  }
  return response.json();
}

export async function validateReceipt(id: number): Promise<Receipt> {
  const response = await fetch(`${API_BASE}/api/receipts/${id}/validate`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error("Failed to validate receipt");
  }
  return response.json();
}

export async function deleteReceipt(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/api/receipts/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete receipt");
  }
}