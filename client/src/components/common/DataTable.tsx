import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import { DataTablePagination } from '@/components/common/DataTablePagination';
import { Input } from '@/components/common/Input';
import { SortableHeader, type SortDirection } from '@/components/common/SortableHeader';
import { UiCard } from '@/components/ui/card';
import { UiTable, UiTableBody, UiTableCell, UiTableHead, UiTableHeader, UiTableRow } from '@/components/ui/table';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  sortKey?: string;
  headerClassName?: string;
  cellClassName?: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T) => string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  sortBy?: string;
  sortOrder?: SortDirection;
  onSortChange?: (sortKey: string) => void;
  totalCount: number;
  totalLabel?: string;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  pageSizeOptions?: number[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  toolbarExtras?: ReactNode;
}

export function DataTable<T>(props: DataTableProps<T>) {
  const {
    data,
    columns,
    getRowKey,
    searchValue,
    onSearchChange,
    searchPlaceholder = 'Search...',
    sortBy,
    sortOrder,
    onSortChange,
    totalCount,
    totalLabel,
    page,
    pageSize,
    isLoading = false,
    emptyTitle = 'No records found',
    emptyDescription = 'Try adjusting your search or create a new entry.',
    toolbarExtras,
  } = props;

  return (
    <UiCard className="overflow-hidden">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {onSearchChange ? (
            <Input
              value={searchValue ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              leftIcon={<Search className="h-4 w-4" />}
              containerClassName="w-full sm:max-w-xs"
            />
          ) : null}
          {toolbarExtras}
        </div>
        <span className="inline-flex w-fit items-center rounded-md bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {totalLabel ?? `${totalCount} items total`}
        </span>
      </div>

      <UiTable>
        <UiTableHeader>
          <UiTableRow className="hover:bg-transparent">
            {columns.map((col) => (
              <UiTableHead key={col.key} className={col.headerClassName}>
                {col.sortKey && onSortChange ? (
                  <SortableHeader
                    label={col.header}
                    active={sortBy === col.sortKey}
                    direction={sortOrder}
                    alignClassName={col.headerClassName}
                    onClick={() => onSortChange(col.sortKey!)}
                  />
                ) : (
                  col.header
                )}
              </UiTableHead>
            ))}
          </UiTableRow>
        </UiTableHeader>
        <UiTableBody>
          {isLoading ? (
            Array.from({ length: Math.min(pageSize, 5) }).map((_, rowIdx) => (
              <UiTableRow key={`skeleton-${rowIdx}`}>
                {columns.map((col) => (
                  <UiTableCell key={col.key}>
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
                  </UiTableCell>
                ))}
              </UiTableRow>
            ))
          ) : data.length === 0 ? (
            <UiTableRow className="hover:bg-transparent">
              <UiTableCell colSpan={columns.length} className="py-12 text-center">
                <p className="text-sm font-medium text-slate-700">{emptyTitle}</p>
                <p className="mt-1 text-xs text-slate-500">{emptyDescription}</p>
              </UiTableCell>
            </UiTableRow>
          ) : (
            data.map((row) => (
              <UiTableRow key={getRowKey(row)}>
                {columns.map((col) => (
                  <UiTableCell key={col.key} className={col.cellClassName}>
                    {col.render(row)}
                  </UiTableCell>
                ))}
              </UiTableRow>
            ))
          )}
        </UiTableBody>
      </UiTable>

      <DataTablePagination
        page={page}
        pageSize={pageSize}
        totalCount={totalCount}
        onPageChange={props.onPageChange}
        onPageSizeChange={props.onPageSizeChange}
        pageSizeOptions={props.pageSizeOptions}
      />
    </UiCard>
  );
}
