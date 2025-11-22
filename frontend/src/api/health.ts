const API_BASE = "http://localhost:4000";

export interface HealthResponse {
  status: "ok" | "degraded" | "down";
  systems: {
    api: {
      status: "up" | "down";
    };
    database: {
      status: "up" | "down";
      driver: string;
      file: string;
    };
  };
  timestamp: string;
}

export async function fetchHealthStatus(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE}/api/health`);
  if (!response.ok) {
    throw new Error("Failed to fetch health status");
  }
  return response.json();
}
