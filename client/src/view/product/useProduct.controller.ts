import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppForm } from '@/hooks/useAppForm';
import { useDebounce } from '@/hooks/useDebounce';
import { getNextSortState } from '@/lib/utils';
import { useCategoriesQuery } from '@/queries/category.queries';
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useProductsQuery,
  useUpdateProductMutation,
} from '@/queries/product.queries';
import { productSchema, type ProductFormValues } from '@/schemas/product.schema';
import { DEFAULT_PAGE_SIZE, LOW_STOCK_THRESHOLD } from '@/types/dashboard.types';
import type { Product, ProductSortField } from '@/types/product.types';

const EMPTY_FORM: ProductFormValues = {
  name: '',
  description: '',
  price: 0,
  stockQuantity: 0,
  categoryIds: [],
};

export function useProductController() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('q') ?? '';
  const debouncedSearch = useDebounce(searchQuery, 250);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<ProductSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const queryParams = useMemo(
    () => ({
      pageNumber: page,
      pageSize,
      search: debouncedSearch.trim() || undefined,
      categoryId:
        categoryFilter !== 'ALL' ? Number(categoryFilter) : undefined,
      sortBy,
      sortOrder,
    }),
    [page, pageSize, debouncedSearch, categoryFilter, sortBy, sortOrder],
  );

  const productsQuery = useProductsQuery(queryParams);
  const categoriesQuery = useCategoriesQuery();
  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();
  const deleteMutation = useDeleteProductMutation();

  const form = useAppForm<ProductFormValues>({
    schema: productSchema,
    defaultValues: EMPTY_FORM,
  });

  const handleSearchChange = useCallback(
    (value: string) => {
      if (value) {
        setSearchParams({ q: value }, { replace: true });
      } else {
        setSearchParams({}, { replace: true });
      }
      setPage(1);
    },
    [setSearchParams],
  );

  const handleCategoryFilterChange = useCallback((value: string) => {
    setCategoryFilter(value);
    setPage(1);
  }, []);

  const handleSortChange = useCallback(
    (field: string) => {
      const next = getNextSortState(sortBy, sortOrder, field as ProductSortField);
      setSortBy(next.sortBy);
      setSortOrder(next.sortOrder);
      setPage(1);
    },
    [sortBy, sortOrder],
  );

  const handleToggleSortOrder = useCallback(() => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setPage(1);
  }, []);

  const handlePageSizeChange = useCallback((nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  }, []);

  const openCreateModal = useCallback(() => {
    setEditingProduct(null);
    form.resetForm(EMPTY_FORM);
    setIsFormOpen(true);
  }, [form]);

  const openEditModal = useCallback(
    (product: Product) => {
      setEditingProduct(product);
      form.resetForm({
        name: product.name,
        description: product.description,
        price: product.price,
        stockQuantity: product.stockQuantity,
        categoryIds: product.categories.map((cat) => cat.id),
      });
      setIsFormOpen(true);
    },
    [form],
  );

  const selectedCategoryIds = form.watch('categoryIds');

  const toggleFormCategory = useCallback(
    (categoryId: number) => {
      const current = form.getValues('categoryIds');
      const exists = current.includes(categoryId);
      const next = exists
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId];
      form.setValue('categoryIds', next, {
        shouldValidate: true,
        shouldDirty: true,
      });
    },
    [form],
  );

  const handleSubmitForm = form.submitWithHandling(async (values) => {
    if (editingProduct) {
      await updateMutation.mutateAsync({
        id: editingProduct.id,
        payload: values,
      });
    } else {
      await createMutation.mutateAsync(values);
    }
    setIsFormOpen(false);
  });

  const confirmDelete = useCallback(async () => {
    if (!deletingProduct) {
      return;
    }
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deletingProduct.id);
      setDeletingProduct(null);
    } catch {
      setDeleteError('Unable to delete product. Please try again.');
    }
  }, [deleteMutation, deletingProduct]);

  return {
    products: productsQuery.data?.data ?? [],
    totalProductsCount: productsQuery.data?.totalRecords ?? 0,
    availableCategories: categoriesQuery.data ?? [],
    lowStockThreshold: LOW_STOCK_THRESHOLD,
    isLoading: productsQuery.isLoading,
    isDeleting: deleteMutation.isPending,
    errorMessage: productsQuery.isError
      ? 'Failed to load products from the .NET API.'
      : deleteError,
    searchQuery,
    categoryFilter,
    sortBy,
    sortOrder,
    page,
    pageSize,
    isFormOpen,
    editingProduct,
    form,
    selectedCategoryIds,
    deletingProduct,
    setPage,
    setIsFormOpen,
    setDeletingProduct,
    handleSearchChange,
    handleCategoryFilterChange,
    handleSortChange,
    handleToggleSortOrder,
    handlePageSizeChange,
    openCreateModal,
    openEditModal,
    toggleFormCategory,
    handleSubmitForm,
    confirmDelete,
  };
}
