import { useCallback, useMemo, useState } from 'react';
import { parseServerError, useAppForm } from '@/hooks/useAppForm';
import { useDebounce } from '@/hooks/useDebounce';
import { getNextSortState } from '@/lib/utils';
import {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from '@/queries/category.queries';
import {
  categorySchema,
  type CategoryFormValues,
} from '@/schemas/category.schema';
import type { Category } from '@/types/category.types';
import { DEFAULT_PAGE_SIZE } from '@/types/dashboard.types';

const EMPTY_FORM: CategoryFormValues = {
  name: '',
  description: '',
};

export type CategorySortField = 'name' | 'productCount' | 'createdAt';

export function useCategoriesController() {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 200);
  const [sortBy, setSortBy] = useState<CategorySortField>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const categoriesQuery = useCategoriesQuery();
  const createMutation = useCreateCategoryMutation();
  const updateMutation = useUpdateCategoryMutation();
  const deleteMutation = useDeleteCategoryMutation();

  const form = useAppForm<CategoryFormValues>({
    schema: categorySchema,
    defaultValues: EMPTY_FORM,
  });

  const allCategories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data],
  );

  const filteredCategories = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const matching = query
      ? allCategories.filter(
          (cat) =>
            cat.name.toLowerCase().includes(query) ||
            (cat.description ?? '').toLowerCase().includes(query),
        )
      : [...allCategories];

    const factor = sortOrder === 'asc' ? 1 : -1;
    matching.sort((a, b) => {
      if (sortBy === 'productCount') {
        return (a.productCount - b.productCount) * factor;
      }
      if (sortBy === 'createdAt') {
        return (
          (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
          factor
        );
      }
      return a.name.localeCompare(b.name) * factor;
    });
    return matching;
  }, [allCategories, debouncedSearch, sortBy, sortOrder]);

  const paginatedCategories = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredCategories.slice(start, start + pageSize);
  }, [filteredCategories, page, pageSize]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setPage(1);
  }, []);

  const handleSortChange = useCallback(
    (field: string) => {
      const next = getNextSortState(
        sortBy,
        sortOrder,
        field as CategorySortField,
      );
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
    setEditingCategory(null);
    form.resetForm(EMPTY_FORM);
    setIsFormOpen(true);
  }, [form]);

  const openEditModal = useCallback(
    (category: Category) => {
      setEditingCategory(category);
      form.resetForm({
        name: category.name,
        description: category.description ?? '',
      });
      setIsFormOpen(true);
    },
    [form],
  );

  const handleSubmitForm = form.submitWithHandling(async (values) => {
    const payload = {
      name: values.name,
      description: values.description.trim() || null,
    };

    if (editingCategory) {
      await updateMutation.mutateAsync({ id: editingCategory.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setIsFormOpen(false);
  });

  const confirmDelete = useCallback(async () => {
    if (!deletingCategory) {
      return;
    }
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deletingCategory.id);
      setDeletingCategory(null);
    } catch (error) {
      setDeleteError(parseServerError(error).message);
      setDeletingCategory(null);
    }
  }, [deleteMutation, deletingCategory]);

  return {
    categories: paginatedCategories,
    totalCategoriesCount: allCategories.length,
    filteredCount: filteredCategories.length,
    isLoading: categoriesQuery.isLoading,
    isDeleting: deleteMutation.isPending,
    errorMessage: categoriesQuery.isError
      ? 'Failed to load categories from the .NET API.'
      : deleteError,
    searchQuery,
    sortBy,
    sortOrder,
    page,
    pageSize,
    isFormOpen,
    editingCategory,
    form,
    deletingCategory,
    setPage,
    setIsFormOpen,
    setDeletingCategory,
    handleSearchChange,
    handleSortChange,
    handlePageSizeChange,
    openCreateModal,
    openEditModal,
    handleSubmitForm,
    confirmDelete,
  };
}
