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
      title={order ? `Order #${order.id}` : 'Order Details'}
      description={
        order ? `Order Date: ${formatDate(order.orderDate)}` : undefined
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
            <StatusBadge tone="indigo">Order #{order.id}</StatusBadge>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-3">
            <span className="text-slate-600">Order Value (INR)</span>
            <span className="text-base font-bold tabular-nums text-slate-900">
              {formatCurrency(order.orderValue)}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-3">
            <span className="text-slate-600">Order Date</span>
            <span className="font-medium text-slate-800">
              {formatDate(order.orderDate)}
            </span>
          </div>
        </div>
      ) : null}
    </AppModal>
  );
}
