import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse, PagedResult } from '@/types/common.types';
import type {
  Product,
  ProductPayload,
  ProductQueryParams,
} from '@/types/product.types';

export const productKeys = {
  all: ['products'] as const,
  list: (params: ProductQueryParams) => ['products', params] as const,
};

export function useProductsQuery(params: ProductQueryParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: async () => {
      const { data } = await apiClient.get<PagedResult<Product>>(
        '/api/products',
        { params },
      );
      return data;
    },
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ProductPayload) => {
      const { data } = await apiClient.post<ApiResponse<Product>>(
        '/api/products',
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: ProductPayload;
    }) => {
      const { data } = await apiClient.put<ApiResponse<Product>>(
        `/api/products/${id}`,
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/api/products/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
