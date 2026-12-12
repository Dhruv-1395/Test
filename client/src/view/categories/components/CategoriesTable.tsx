import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import type { SortDirection } from '@/components/common/SortableHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { TableRowActions } from '@/components/common/TableRowActions';
import { formatDate } from '@/lib/utils';
import type { Category } from '@/types/category.types';
import type { CategorySortField } from '../useCategories.controller';

export interface CategoriesTableProps {
  categories: Category[];
  searchQuery: string;
  sortBy: CategorySortField;
  sortOrder: SortDirection;
  filteredCount: number;
  totalCategoriesCount: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onSortChange: (sortKey: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export function CategoriesTable({
  categories,
  searchQuery,
  sortBy,
  sortOrder,
  filteredCount,
  totalCategoriesCount,
  page,
  pageSize,
  isLoading,
  onSearchChange,
  onSortChange,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
}: CategoriesTableProps) {
  const columns: DataTableColumn<Category>[] = [
    {
      key: 'name',
      header: 'Category',
      sortKey: 'name',
      render: (category) => (
        <StatusBadge tone="indigo">{category.name}</StatusBadge>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      cellClassName: 'max-w-sm',
      render: (category) => (
        <p className="line-clamp-2 text-xs text-slate-500">
          {category.description || '—'}
        </p>
      ),
    },
    {
      key: 'productCount',
      header: 'Assigned Products',
      sortKey: 'productCount',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (category) => (
        <StatusBadge tone="slate" className="tabular-nums">
          {category.productCount}
        </StatusBadge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortKey: 'createdAt',
      cellClassName: 'text-xs text-slate-500 whitespace-nowrap',
      render: (category) => formatDate(category.createdAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right whitespace-nowrap',
      render: (category) => (
        <TableRowActions
          itemLabel={category.name}
          onEdit={() => onEdit(category)}
          onDelete={() => onDelete(category)}
        />
      ),
    },
  ];

  return (
    <DataTable
      data={categories}
      columns={columns}
      getRowKey={(category) => String(category.id)}
      searchValue={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search categories..."
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      totalCount={filteredCount}
      totalLabel={`${totalCategoriesCount} categories total`}
      page={page}
      pageSize={pageSize}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      isLoading={isLoading}
      emptyTitle="No categories found"
      emptyDescription="Create a category to classify your products."
    />
  );
}
