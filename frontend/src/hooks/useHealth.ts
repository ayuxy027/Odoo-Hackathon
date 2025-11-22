import { useEffect, useState } from "react"
import { fetchHealthStatus, type HealthResponse } from "@/api/health"

export const useHealth = () => {
  const [data, setData] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = async () => {
    try {
      setLoading(true)
      setError(null)
      const healthData = await fetchHealthStatus()
      setData(healthData)
    } catch (err) {
      console.error(err)
      setError("Failed to fetch health status. Backend may be down.")
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refetch()
    // Auto-refresh every 10 seconds
    const interval = setInterval(refetch, 10000)
    return () => clearInterval(interval)
  }, [])

  return { data, loading, error, refetch }
}
