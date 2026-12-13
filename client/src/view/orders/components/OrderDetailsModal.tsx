import { AppModal } from '@/components/common/AppModal';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Order } from '@/types/order.types';

export interface OrderDetailsModalProps {
  order: Order | null;
  onClose: () => void;
}

export function OrderDetailsModal({ order, onClose }: OrderDetailsModalProps) {
  return (
    <AppModal
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      title={order ? `Order #${order.id} — Products` : 'Order Products'}
      description={
        order ? `Placed on ${formatDate(order.orderDate)}` : undefined
      }
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {order ? (
        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3.5">
            <div>
              <div className="text-xs text-slate-500">Customer ID</div>
              <div className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                #{order.customerId}
              </div>
            </div>
            <StatusBadge tone="indigo">
              {order.items.length} product{order.items.length === 1 ? '' : 's'}
            </StatusBadge>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500">
              All Order Items
            </div>
            {order.items.length === 0 ? (
              <div className="rounded-lg border border-slate-200 px-3.5 py-4 text-center text-xs text-slate-500">
                No product items recorded for this order.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {order.items.map((item) => (
                  <div
                    key={item.id ?? item.productId}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-800">
                        {item.productName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.quantity} × {formatCurrency(item.unitPrice)}
                      </div>
                    </div>
                    <div className="shrink-0 font-semibold tabular-nums text-slate-900">
                      {formatCurrency(item.lineTotal)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-3 font-semibold text-slate-900">
            <span>Order Value (INR)</span>
            <span className="tabular-nums">
              {formatCurrency(order.orderValue)}
            </span>
          </div>
        </div>
      ) : null}
    </AppModal>
  );
}
