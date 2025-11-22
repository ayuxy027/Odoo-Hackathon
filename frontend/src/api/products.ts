import { authenticatedFetch, API_BASE } from './utils';

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  unit: string;
  status: "ready" | "low" | "out";
  reorderLevel?: number;
}

export interface CreateProductRequest {
  name: string;
  sku: string;
  description?: string;
  categoryId?: number;
  uom?: string;
  price?: number;
  cost?: number;
  supplier?: string;
  reorderLevel?: number;
  initialStock?: number;
}

export interface UpdateProductRequest {
  name?: string;
  sku?: string;
  description?: string;
  categoryId?: number;
  uom?: string;
  price?: number;
  cost?: number;
  supplier?: string;
  reorderLevel?: number;
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await authenticatedFetch('/api/products');
  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }
  return response.json();
}

export async function fetchProduct(id: number): Promise<Product> {
  const response = await authenticatedFetch(`/api/products/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch product");
  }
  return response.json();
}

export async function createProduct(data: CreateProductRequest): Promise<Product> {
  const response = await authenticatedFetch('/api/products', {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to create product");
  }
  return response.json();
}

export async function updateProduct(id: number, data: UpdateProductRequest): Promise<Product> {
  const response = await authenticatedFetch(`/api/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update product");
  }
  return response.json();
}

export async function deleteProduct(id: number): Promise<void> {
  const response = await authenticatedFetch(`/api/products/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete product");
  }
}

export async function updateProductStock(id: number, quantity: number, warehouseId?: number): Promise<Product> {
  const response = await authenticatedFetch(`/api/products/${id}/stock`, {
    method: "PATCH",
    body: JSON.stringify({ quantity, warehouseId }),
  });
  if (!response.ok) {
    throw new Error("Failed to update stock");
  }
  return response.json();
}

export async function updateProductStatus(id: number, status: "ready" | "low" | "out"): Promise<Product> {
  try {
    const response = await authenticatedFetch(`/api/products/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
      throw new Error(errorData.error || `Failed to update status: HTTP ${response.status}`);
    }
    
    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error("Network error: Could not connect to server. Is the backend running?");
    }
    throw error;
  }
}