import { authenticatedFetch, API_BASE } from './utils';

export interface Category {
  id: number;
  name: string;
  description: string;
  createdAt: string;
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await authenticatedFetch('/api/categories');
  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }
  return response.json();
}

export async function createCategory(name: string, description?: string): Promise<Category> {
  const response = await authenticatedFetch('/api/categories', {
    method: "POST",
    body: JSON.stringify({ name, description }),
  });
  if (!response.ok) {
    throw new Error("Failed to create category");
  }
  return response.json();
}

export async function updateCategory(id: number, name: string, description?: string): Promise<Category> {
  const response = await authenticatedFetch(`/api/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name, description }),
  });
  if (!response.ok) {
    throw new Error("Failed to update category");
  }
  return response.json();
}

export async function deleteCategory(id: number): Promise<void> {
  const response = await authenticatedFetch(`/api/categories/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete category");
  }
}
