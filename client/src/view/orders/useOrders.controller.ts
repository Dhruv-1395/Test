import { useCallback, useMemo, useState } from 'react';
import { parseServerError, useAppForm } from '@/hooks/useAppForm';
import { useDebounce } from '@/hooks/useDebounce';
import { getNextSortState } from '@/lib/utils';
import {
  useCreateOrderMutation,
  useDeleteOrderMutation,
  useOrdersQuery,
  useUniqueOrdersQuery,
  useUpdateOrderMutation,
} from '@/queries/order.queries';
import { orderSchema, type OrderFormValues } from '@/schemas/order.schema';
import { DEFAULT_PAGE_SIZE } from '@/types/dashboard.types';
import type { Order, OrderSortField } from '@/types/order.types';

function todayDateInput(): string {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_ORDER_FORM: OrderFormValues = {
  customerId: 1,
  orderValue: 0,
  orderDate: todayDateInput(),
};

export function useOrdersController() {
  const [customerSearch, setCustomerSearch] = useState('');
  const debouncedCustomerSearch = useDebounce(customerSearch, 250);
  const [viewMode, setViewMode] = useState<'all' | 'unique'>('all');
  const [sortBy, setSortBy] = useState<OrderSortField>('orderDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<Order | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const parsedCustomerId = useMemo(() => {
    const trimmed = debouncedCustomerSearch.trim();
    if (!trimmed) {
      return undefined;
    }
    const num = Number(trimmed);
    return Number.isInteger(num) && num > 0 ? num : undefined;
  }, [debouncedCustomerSearch]);

  const ordersQuery = useOrdersQuery(
    {
      pageNumber: page,
      pageSize,
      customerId: parsedCustomerId,
      sortBy,
      sortOrder,
    },
    viewMode === 'all',
  );
  const uniqueOrdersQuery = useUniqueOrdersQuery(viewMode === 'unique');

  const createMutation = useCreateOrderMutation();
  const updateMutation = useUpdateOrderMutation();
  const deleteMutation = useDeleteOrderMutation();

  const form = useAppForm<OrderFormValues>({
    schema: orderSchema,
    defaultValues: EMPTY_ORDER_FORM,
  });

  const uniqueSorted = useMemo(() => {
    const list = uniqueOrdersQuery.data ?? [];
    const filtered = parsedCustomerId
      ? list.filter((order) => order.customerId === parsedCustomerId)
      : [...list];

    const factor = sortOrder === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      if (sortBy === 'id') return (a.id - b.id) * factor;
      if (sortBy === 'customerId') return (a.customerId - b.customerId) * factor;
      if (sortBy === 'orderValue') return (a.orderValue - b.orderValue) * factor;
      return (
        (new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime()) *
        factor
      );
    });
    return filtered;
  }, [parsedCustomerId, sortBy, sortOrder, uniqueOrdersQuery.data]);

  const displayedOrders = useMemo(() => {
    if (viewMode === 'unique') {
      const start = (page - 1) * pageSize;
      return uniqueSorted.slice(start, start + pageSize);
    }
    return ordersQuery.data?.data ?? [];
  }, [ordersQuery.data, page, pageSize, uniqueSorted, viewMode]);

  const totalOrdersCount =
    viewMode === 'unique'
      ? uniqueSorted.length
      : (ordersQuery.data?.totalRecords ?? 0);

  const handleSearchChange = useCallback((value: string) => {
    setCustomerSearch(value);
    setPage(1);
  }, []);

  const handleViewModeChange = useCallback((mode: 'all' | 'unique') => {
    setViewMode(mode);
    setPage(1);
  }, []);

  const handleSortChange = useCallback(
    (field: string) => {
      const next = getNextSortState(sortBy, sortOrder, field as OrderSortField);
      setSortBy(next.sortBy);
      setSortOrder(next.sortOrder);
      setPage(1);
    },
    [sortBy, sortOrder],
  );

  const handlePageSizeChange = useCallback((nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  }, []);

  const openCreateModal = useCallback(() => {
    setEditingOrder(null);
    form.resetForm({ ...EMPTY_ORDER_FORM, orderDate: todayDateInput() });
    setIsFormOpen(true);
  }, [form]);

  const openEditModal = useCallback(
    (order: Order) => {
      setEditingOrder(order);
      form.resetForm({
        customerId: order.customerId,
        orderValue: order.orderValue,
        orderDate: order.orderDate.slice(0, 10),
      });
      setIsFormOpen(true);
    },
    [form],
  );

  const handleSubmitForm = form.submitWithHandling(async (values) => {
    const payload = {
      customerId: values.customerId,
      orderValue: values.orderValue,
      orderDate: new Date(`${values.orderDate}T00:00:00Z`).toISOString(),
    };

    if (editingOrder) {
      await updateMutation.mutateAsync({ id: editingOrder.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setIsFormOpen(false);
  });

  const confirmDelete = useCallback(async () => {
    if (!deletingOrder) {
      return;
    }
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deletingOrder.id);
      setDeletingOrder(null);
    } catch (error) {
      setDeleteError(parseServerError(error).message);
      setDeletingOrder(null);
    }
  }, [deleteMutation, deletingOrder]);

  const isLoading =
    viewMode === 'unique' ? uniqueOrdersQuery.isLoading : ordersQuery.isLoading;
  const isError =
    viewMode === 'unique' ? uniqueOrdersQuery.isError : ordersQuery.isError;

  return {
    orders: displayedOrders,
    totalOrdersCount,
    isLoading,
    isDeleting: deleteMutation.isPending,
    errorMessage: isError
      ? 'Failed to load orders from the .NET API.'
      : deleteError,
    customerSearch,
    viewMode,
    sortBy,
    sortOrder,
    page,
    pageSize,
    selectedOrder,
    isFormOpen,
    editingOrder,
    form,
    deletingOrder,
    setPage,
    setSelectedOrder,
    setIsFormOpen,
    setDeletingOrder,
    handleSearchChange,
    handleViewModeChange,
    handleSortChange,
    handlePageSizeChange,
    openCreateModal,
    openEditModal,
    handleSubmitForm,
    confirmDelete,
  };
}
