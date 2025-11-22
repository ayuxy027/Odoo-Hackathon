import { useQuery } from "@tanstack/react-query";
import { fetchHealthStatus, type HealthResponse } from "@/api/health";

export const useHealth = () => {
  const { data, isLoading, error, refetch } = useQuery<HealthResponse, Error>({
    queryKey: ["health"],
    queryFn: fetchHealthStatus,
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  return {
    data,
    loading: isLoading,
    error: error?.message,
    refetch,
  };
};

