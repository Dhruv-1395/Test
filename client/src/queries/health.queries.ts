import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { HealthResponse } from '@/types/common.types';

export function useHealthQuery() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const { data } = await apiClient.get<HealthResponse>('/health', {
        timeout: 3000,
      });
      return data;
    },
    retry: false,
    refetchInterval: 5 * 60 * 1000,
  });
}
