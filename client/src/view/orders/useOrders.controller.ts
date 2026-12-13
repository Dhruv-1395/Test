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
import { useProductsQuery } from '@/queries/product.queries';
import { orderSchema, type OrderFormValues } from '@/schemas/order.schema';
import { DEFAULT_PAGE_SIZE } from '@/types/dashboard.types';
import type { Order, OrderSortField } from '@/types/order.types';

function todayDateInput(): string {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_ORDER_FORM: OrderFormValues = {
  customerId: 1,
  orderDate: todayDateInput(),
  items: [],
};

export interface SelectedOrderLine {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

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

  const [draftProductId, setDraftProductId] = useState<string>('');
  const [draftQuantity, setDraftQuantity] = useState<string>('1');

  const parsedCustomerId = useMemo(() => {
    const trimmed = debouncedCustomerSearch.trim();
    if (!trimmed) return undefined;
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
  const productsQuery = useProductsQuery({
    pageNumber: 1,
    pageSize: 100,
    sortBy: 'name',
    sortOrder: 'asc',
  });

  const createMutation = useCreateOrderMutation();
  const updateMutation = useUpdateOrderMutation();
  const deleteMutation = useDeleteOrderMutation();

  const form = useAppForm<OrderFormValues>({
    schema: orderSchema,
    defaultValues: EMPTY_ORDER_FORM,
  });

  const catalogProducts = useMemo(
    () => productsQuery.data?.data ?? [],
    [productsQuery.data],
  );

  const activeDraftProductId =
    draftProductId || (catalogProducts[0] ? String(catalogProducts[0].id) : '');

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
    setDraftQuantity('1');
    if (catalogProducts[0]) {
      setDraftProductId(String(catalogProducts[0].id));
    }
    setIsFormOpen(true);
  }, [catalogProducts, form]);

  const openEditModal = useCallback(
    (order: Order) => {
      setEditingOrder(order);
      form.resetForm({
        customerId: order.customerId,
        orderDate: order.orderDate.slice(0, 10),
        items: order.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });
      setDraftQuantity('1');
      if (catalogProducts[0]) {
        setDraftProductId(String(catalogProducts[0].id));
      }
      setIsFormOpen(true);
    },
    [catalogProducts, form],
  );

  const formItems = form.watch('items');

  const selectedLines: SelectedOrderLine[] = useMemo(() => {
    return formItems.map((item) => {
      const catalogMatch = catalogProducts.find((p) => p.id === item.productId);
      const snapshotMatch = editingOrder?.items.find(
        (i) => i.productId === item.productId,
      );
      const unitPrice = catalogMatch?.price ?? snapshotMatch?.unitPrice ?? 0;
      const productName =
        catalogMatch?.name ??
        snapshotMatch?.productName ??
        `Product #${item.productId}`;
      return {
        productId: item.productId,
        productName,
        unitPrice,
        quantity: item.quantity,
        lineTotal: unitPrice * item.quantity,
      };
    });
  }, [catalogProducts, editingOrder, formItems]);

  const estimatedTotal = useMemo(
    () => selectedLines.reduce((sum, line) => sum + line.lineTotal, 0),
    [selectedLines],
  );

  const addDraftItem = useCallback(() => {
    const productId = Number(activeDraftProductId);
    const quantity = Math.max(1, Math.floor(Number(draftQuantity) || 1));
    if (!Number.isInteger(productId) || productId <= 0) {
      return;
    }

    const current = form.getValues('items');
    const exists = current.some((i) => i.productId === productId);
    const next = exists
      ? current.map((i) =>
          i.productId === productId
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        )
      : [...current, { productId, quantity }];

    form.setValue('items', next, { shouldValidate: true, shouldDirty: true });
    setDraftQuantity('1');
  }, [activeDraftProductId, draftQuantity, form]);

  const updateItemQuantity = useCallback(
    (productId: number, nextQuantity: number) => {
      const safeQty = Math.max(1, Math.floor(nextQuantity || 1));
      const next = form
        .getValues('items')
        .map((item) =>
          item.productId === productId ? { ...item, quantity: safeQty } : item,
        );
      form.setValue('items', next, { shouldValidate: true, shouldDirty: true });
    },
    [form],
  );

  const removeFormItem = useCallback(
    (productId: number) => {
      const next = form
        .getValues('items')
        .filter((item) => item.productId !== productId);
      form.setValue('items', next, { shouldValidate: true, shouldDirty: true });
    },
    [form],
  );

  const handleSubmitForm = form.submitWithHandling(async (values) => {
    const payload = {
      customerId: values.customerId,
      orderDate: new Date(`${values.orderDate}T00:00:00Z`).toISOString(),
      items: values.items,
    };

    if (editingOrder) {
      await updateMutation.mutateAsync({ id: editingOrder.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setIsFormOpen(false);
  });

  const confirmDelete = useCallback(async () => {
    if (!deletingOrder) return;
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
    catalogProducts,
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
    selectedLines,
    estimatedTotal,
    draftProductId: activeDraftProductId,
    draftQuantity,
    deletingOrder,
    setPage,
    setSelectedOrder,
    setIsFormOpen,
    setDraftProductId,
    setDraftQuantity,
    setDeletingOrder,
    handleSearchChange,
    handleViewModeChange,
    handleSortChange,
    handlePageSizeChange,
    openCreateModal,
    openEditModal,
    addDraftItem,
    updateItemQuantity,
    removeFormItem,
    handleSubmitForm,
    confirmDelete,
  };
}
