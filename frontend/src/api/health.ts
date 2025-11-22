const API_BASE = import.meta.env.VITE_API_URL

export interface HealthResponse {
  status: "ok" | "degraded" | "down"
  systems: {
    api: {
      status: "up" | "down"
      version: string
      environment: string
    }
    database: {
      status: "up" | "down" | "degraded"
      driver: string
      file: string
      connection: boolean
      schema: string
      error: string | null
    }
    application: {
      status: "up" | "down" | "degraded"
      initialized: boolean
      error: string | null
    }
    endpoints: {
      status: "up" | "down" | "degraded"
      details: {
        [key: string]: {
          status: "up" | "down" | "degraded"
          message: string
        }
      }
      failedCount: number
      totalEndpoints: number
    }
    services: {
      status: "ok" | "degraded"
      details: {
        [key: string]: {
          status: "up" | "down" | "degraded"
          name: string
          description: string
          version: string
          uptime: number
        }
      }
    }
  }
  timestamp: string
  uptime: number
  memory: {
    rss: number
    heapTotal: number
    heapUsed: number
  }
  process: {
    pid: number
    platform: string
    version: string
  }
}

export async function fetchHealthStatus(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE}/api/health`)
  if (!response.ok) {
    throw new Error("Failed to fetch health status")
  }
  return response.json()
}