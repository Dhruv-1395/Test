import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, PagedResult } from '@/types/common.types';
import type { Order, OrderPayload, OrderQueryParams } from '@/types/order.types';

export const orderKeys = {
  all: ['orders'] as const,
  list: (params: OrderQueryParams) => ['orders', params] as const,
  unique: ['orders', 'unique'] as const,
};

export function useOrdersQuery(params: OrderQueryParams, enabled = true) {
  return useQuery({
    queryKey: orderKeys.list(params),
    enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<PagedResult<Order>>('/api/orders', {
        params,
      });
      return data;
    },
  });
}

export function useUniqueOrdersQuery(enabled = false) {
  return useQuery({
    queryKey: orderKeys.unique,
    enabled,
    queryFn: async () => {
      const { data } = await apiClient.get<Order[]>('/api/orders/unique');
      return data;
    },
  });
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: OrderPayload) => {
      const { data } = await apiClient.post<ApiResponse<Order>>(
        '/api/orders',
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useUpdateOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: OrderPayload;
    }) => {
      const { data } = await apiClient.put<ApiResponse<Order>>(
        `/api/orders/${id}`,
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useDeleteOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/api/orders/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
