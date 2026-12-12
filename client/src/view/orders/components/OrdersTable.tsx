import { DataTable, type DataTableColumn } from '@/components/common/DataTable';
import { Select } from '@/components/common/Select';
import type { SortDirection } from '@/components/common/SortableHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { TableRowActions } from '@/components/common/TableRowActions';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Order, OrderSortField } from '@/types/order.types';

const VIEW_MODE_OPTIONS = [
  { label: 'All Orders', value: 'all' },
  { label: 'Unique per Customer', value: 'unique' },
];

export interface OrdersTableProps {
  orders: Order[];
  customerSearch: string;
  viewMode: 'all' | 'unique';
  sortBy: OrderSortField;
  sortOrder: SortDirection;
  totalOrdersCount: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onViewModeChange: (mode: 'all' | 'unique') => void;
  onSortChange: (sortKey: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (order: Order) => void;
  onEdit: (order: Order) => void;
  onDelete: (order: Order) => void;
}

export function OrdersTable(props: OrdersTableProps) {
  const {
    orders,
    customerSearch,
    viewMode,
    sortBy,
    sortOrder,
    totalOrdersCount,
    page,
    pageSize,
    isLoading,
  } = props;

  const columns: DataTableColumn<Order>[] = [
    {
      key: 'id',
      header: 'Order ID',
      sortKey: 'id',
      render: (o) => (
        <span className="font-semibold text-slate-900 tabular-nums">#{o.id}</span>
      ),
    },
    {
      key: 'customerId',
      header: 'Customer ID',
      sortKey: 'customerId',
      render: (o) => (
        <StatusBadge tone="indigo" className="tabular-nums">
          Customer #{o.customerId}
        </StatusBadge>
      ),
    },
    {
      key: 'orderValue',
      header: 'Order Value (INR)',
      sortKey: 'orderValue',
      headerClassName: 'text-right',
      cellClassName: 'text-right font-semibold tabular-nums text-slate-900',
      render: (o) => formatCurrency(o.orderValue),
    },
    {
      key: 'orderDate',
      header: 'Order Date',
      sortKey: 'orderDate',
      cellClassName: 'text-xs text-slate-500 whitespace-nowrap',
      render: (o) => formatDate(o.orderDate),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right whitespace-nowrap',
      render: (o) => (
        <TableRowActions
          itemLabel={`Order #${o.id}`}
          onView={() => props.onView(o)}
          onEdit={() => props.onEdit(o)}
          onDelete={() => props.onDelete(o)}
        />
      ),
    },
  ];

  return (
    <DataTable
      data={orders}
      columns={columns}
      getRowKey={(o) => String(o.id)}
      searchValue={customerSearch}
      onSearchChange={props.onSearchChange}
      searchPlaceholder="Filter by customer ID..."
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={props.onSortChange}
      totalCount={totalOrdersCount}
      totalLabel={`${totalOrdersCount} orders total`}
      page={page}
      pageSize={pageSize}
      onPageChange={props.onPageChange}
      onPageSizeChange={props.onPageSizeChange}
      isLoading={isLoading}
      emptyTitle="No matching orders"
      emptyDescription="Try adjusting your customer filter or create a new order."
      toolbarExtras={
        <Select
          value={viewMode}
          onValueChange={(val) =>
            props.onViewModeChange(val as 'all' | 'unique')
          }
          options={VIEW_MODE_OPTIONS}
          triggerClassName="w-48"
        />
      }
    />
  );
}
