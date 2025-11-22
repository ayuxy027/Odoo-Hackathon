import { authenticatedFetch, API_BASE } from './utils';

export interface Delivery {
  id: number;
  ref: string;
  customer: string;
  date: string;
  items: number;
  status: "draft" | "waiting" | "ready" | "done";
}

export interface CreateDeliveryRequest {
  customer: string;
  items: Array<{ productId: number; quantity: number; unitPrice?: number }>;
  remarks?: string;
}

export interface UpdateDeliveryRequest {
  customer?: string;
  items?: Array<{ productId: number; quantity: number; unitPrice?: number }>;
  remarks?: string;
  status?: "draft" | "waiting" | "ready" | "done";
}

export async function fetchDeliveries(): Promise<Delivery[]> {
  const response = await authenticatedFetch('/api/deliveries');
  if (!response.ok) {
    throw new Error("Failed to fetch deliveries");
  }
  return response.json();
}

export async function fetchDelivery(id: number): Promise<Delivery> {
  const response = await authenticatedFetch(`/api/deliveries/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch delivery");
  }
  return response.json();
}

export async function createDelivery(data: CreateDeliveryRequest): Promise<Delivery> {
  const response = await authenticatedFetch('/api/deliveries', {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to create delivery");
  }
  return response.json();
}

export async function updateDelivery(id: number, data: UpdateDeliveryRequest): Promise<Delivery> {
  const response = await authenticatedFetch(`/api/deliveries/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update delivery");
  }
  return response.json();
}

export async function validateDelivery(id: number): Promise<Delivery> {
  const response = await authenticatedFetch(`/api/deliveries/${id}/validate`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error("Failed to validate delivery");
  }
  return response.json();
}

export async function deleteDelivery(id: number): Promise<void> {
  const response = await authenticatedFetch(`/api/deliveries/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete delivery");
  }
}
