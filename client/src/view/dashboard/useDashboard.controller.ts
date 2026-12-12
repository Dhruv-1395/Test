import { useMemo } from 'react';
import { API_BASE_URL } from '@/lib/apiClient';
import { useCategoriesQuery } from '@/queries/category.queries';
import { useHealthQuery } from '@/queries/health.queries';
import { useOrdersQuery } from '@/queries/order.queries';
import { useProductsQuery } from '@/queries/product.queries';
import { LOW_STOCK_THRESHOLD } from '@/types/dashboard.types';

export function useDashboardController() {
  const productsQuery = useProductsQuery({ pageNumber: 1, pageSize: 100 });
  const categoriesQuery = useCategoriesQuery();
  const ordersQuery = useOrdersQuery({
    pageNumber: 1,
    pageSize: 5,
    sortBy: 'orderDate',
    sortOrder: 'desc',
  });
  const healthQuery = useHealthQuery();

  const lowStockProducts = useMemo(() => {
    const items = productsQuery.data?.data ?? [];
    return items.filter(
      (product) => product.stockQuantity <= LOW_STOCK_THRESHOLD,
    );
  }, [productsQuery.data]);

  const recentOrders = useMemo(
    () => ordersQuery.data?.data ?? [],
    [ordersQuery.data],
  );

  const recentOrderVolume = useMemo(
    () => recentOrders.reduce((sum, order) => sum + order.orderValue, 0),
    [recentOrders],
  );

  const metrics = {
    totalProducts: productsQuery.data?.totalRecords ?? 0,
    totalCategories: categoriesQuery.data?.length ?? 0,
    totalOrders: ordersQuery.data?.totalRecords ?? 0,
    recentOrderVolume,
    lowStockCount: lowStockProducts.length,
  };

  const isLoading =
    productsQuery.isLoading ||
    categoriesQuery.isLoading ||
    ordersQuery.isLoading;

  const isError =
    productsQuery.isError || categoriesQuery.isError || ordersQuery.isError;

  return {
    metrics,
    recentOrders,
    lowStockProducts,
    isLoading,
    errorMessage: isError
      ? 'Failed to load dashboard summary from the .NET API.'
      : null,
    systemHealth: {
      apiBaseUrl: API_BASE_URL,
      isConnected: healthQuery.isSuccess,
      isChecking: healthQuery.isFetching,
      statusText: healthQuery.data?.status ?? 'Unreachable',
      timestampUtc: healthQuery.data?.timestampUtc ?? null,
      hasDataErrors: isError,
      onRefresh: () => void healthQuery.refetch(),
    },
  };
}
