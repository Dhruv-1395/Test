import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/common/StatusBadge';
import { UiCard, UiCardContent, UiCardHeader, UiCardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Order } from '@/types/order.types';

export interface RecentOrdersCardProps {
  orders: Order[];
  isLoading: boolean;
}

export function RecentOrdersCard({ orders, isLoading }: RecentOrdersCardProps) {
  return (
    <UiCard className="lg:col-span-2">
      <UiCardHeader className="flex-row items-center justify-between border-b border-slate-100 pb-4">
        <UiCardTitle>Recent Orders</UiCardTitle>
        <Link
          to="/orders"
          className="text-xs font-medium text-[#3b28cc] hover:underline"
        >
          View all orders
        </Link>
      </UiCardHeader>
      <UiCardContent className="p-0">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-10 w-full animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No recent orders recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div>
                  <div className="text-sm font-medium text-slate-900">
                    Order #{order.id}
                  </div>
                  <div className="text-xs text-slate-400">
                    {formatDate(order.orderDate)}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge tone="indigo" className="tabular-nums">
                    Customer #{order.customerId}
                  </StatusBadge>
                  <span className="min-w-20 text-right text-sm font-semibold tabular-nums text-slate-900">
                    {formatCurrency(order.orderValue)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </UiCardContent>
    </UiCard>
  );
}
