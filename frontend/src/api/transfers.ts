import { authenticatedFetch, API_BASE } from './utils';

export interface InternalTransfer {
  id: number;
  ref: string;
  source: string;
  destination: string;
  items: number;
  status: "draft" | "waiting" | "ready" | "done";
  date: string;
}

export interface CreateTransferRequest {
  source: string;
  destination: string;
  items: Array<{ productId: number; quantity: number }>;
}

export interface UpdateTransferRequest {
  source?: string;
  destination?: string;
  items?: Array<{ productId: number; quantity: number }>;
  status?: "draft" | "waiting" | "ready" | "done";
}

export async function fetchTransfers(): Promise<InternalTransfer[]> {
  const response = await authenticatedFetch('/api/transfers');
  if (!response.ok) {
    throw new Error("Failed to fetch transfers");
  }
  return response.json();
}

export async function createTransfer(data: CreateTransferRequest): Promise<InternalTransfer> {
  const response = await authenticatedFetch('/api/transfers', {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to create transfer");
  }
  return response.json();
}

export async function updateTransfer(id: number, data: UpdateTransferRequest): Promise<InternalTransfer> {
  const response = await authenticatedFetch(`/api/transfers/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update transfer");
  }
  return response.json();
}

export async function deleteTransfer(id: number): Promise<void> {
  const response = await authenticatedFetch(`/api/transfers/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete transfer");
  }
}

export async function validateTransfer(id: number): Promise<InternalTransfer> {
  const response = await authenticatedFetch(`/api/transfers/${id}/validate`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error("Failed to validate transfer");
  }
  return response.json();
}
