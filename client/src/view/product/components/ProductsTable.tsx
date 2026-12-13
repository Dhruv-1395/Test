import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import { Select } from '@/components/common/Select';
import type { SortDirection } from '@/components/common/SortableHeader';
import { StatusBadge, type BadgeTone } from '@/components/common/StatusBadge';
import { TableRowActions } from '@/components/common/TableRowActions';
import { TableSortControl } from '@/components/common/TableSortControl';
import { formatCurrency,formatDate } from '@/lib/utils';
import type { Category } from '@/types/category.types';
import type { Product, ProductSortField } from '@/types/product.types';

const PRODUCT_SORT_OPTIONS = [
  { label: 'Sort: Newest', value: 'createdAt' },
  { label: 'Sort: Name', value: 'name' },
  { label: 'Sort: Price', value: 'price' },
  { label: 'Sort: Stock', value: 'stockQuantity' },
];

function getStockTone(quantity: number, lowStockThreshold: number): BadgeTone {
  if (quantity === 0) return 'rose';
  if (quantity <= lowStockThreshold) return 'amber';
  return 'emerald';
}

export interface ProductsTableProps {
  products: Product[];
  availableCategories: Category[];
  lowStockThreshold: number;
  searchQuery: string;
  categoryFilter: string;
  sortBy: ProductSortField;
  sortOrder: SortDirection;
  totalProductsCount: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onCategoryFilterChange: (value: string) => void;
  onSortChange: (sortKey: string) => void;
  onToggleSortOrder: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductsTable(props: ProductsTableProps) {
  const categoryOptions = [
    { label: 'All Categories', value: 'ALL' },
    ...props.availableCategories.map((c) => ({ label: c.name, value: String(c.id) })),
  ];

  const columns: DataTableColumn<Product>[] = [
    {
      key: 'name',
      header: 'Product Name',
      sortKey: 'name',
      cellClassName: 'min-w-[200px] max-w-[240px]',
      render: (p) => <div className="font-medium text-slate-900">{p.name}</div>,
    },
    {
      key: 'description',
      header: 'Description',
      cellClassName: 'min-w-[220px] max-w-[280px]',
      render: (p) => (
        <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">{p.description}</p>
      ),
    },
    {
      key: 'price',
      header: 'Price (INR)',
      sortKey: 'price',
      headerClassName: 'text-right',
      cellClassName: 'text-right font-medium tabular-nums text-slate-800',
      render: (p) => formatCurrency(p.price),
    },
    {
      key: 'stockQuantity',
      header: 'Stock Quantity',
      sortKey: 'stockQuantity',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      render: (p) => (
        <StatusBadge tone={getStockTone(p.stockQuantity, props.lowStockThreshold)} className="min-w-8 justify-center font-semibold tabular-nums">
          {p.stockQuantity}
        </StatusBadge>
      ),
    },
    {
      key: 'categories',
      header: 'Categories',
      cellClassName: 'min-w-[140px]',
      render: (p) => (
        <div className="flex flex-col items-start gap-1">
          {p.categories.map((cat) => (
            <StatusBadge key={cat.id} tone="indigo">{cat.name}</StatusBadge>
          ))}
        </div>
      ),
    },
    {
          key: 'createdAt',
          header: 'Created',
          sortKey: 'createdAt',
          cellClassName: 'text-xs text-slate-500 whitespace-nowrap',
          render: (p) => formatDate(p.createdAt),
        },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right whitespace-nowrap',
      render: (p) => (
        <TableRowActions itemLabel={p.name} onEdit={() => props.onEdit(p)} onDelete={() => props.onDelete(p)} />
      ),
    },
  ];

  return (
    <DataTable
      data={props.products}
      columns={columns}
      getRowKey={(p) => String(p.id)}
      searchValue={props.searchQuery}
      onSearchChange={props.onSearchChange}
      searchPlaceholder="Search products by name..."
      sortBy={props.sortBy}
      sortOrder={props.sortOrder}
      onSortChange={props.onSortChange}
      totalCount={props.totalProductsCount}
      totalLabel={`${props.totalProductsCount} products total`}
      page={props.page}
      pageSize={props.pageSize}
      onPageChange={props.onPageChange}
      onPageSizeChange={props.onPageSizeChange}
      isLoading={props.isLoading}
      emptyTitle="No matching products"
      emptyDescription="Try clearing your filters or create a new catalog item."
      toolbarExtras={
        <>
          <Select value={props.categoryFilter} onValueChange={props.onCategoryFilterChange} options={categoryOptions} triggerClassName="w-44" />
          <TableSortControl sortBy={props.sortBy} sortOrder={props.sortOrder} options={PRODUCT_SORT_OPTIONS} onSortByChange={props.onSortChange} onToggleOrder={props.onToggleSortOrder} />
        </>
      }
    />
  );
}
