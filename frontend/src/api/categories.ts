const API_BASE = "http://localhost:4000";

export interface Category {
  id: number;
  name: string;
  description: string;
  createdAt: string;
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE}/api/categories`);
  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }
  return response.json();
}