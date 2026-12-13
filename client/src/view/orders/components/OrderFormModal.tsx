import type { BaseSyntheticEvent } from 'react';
import { AppModal } from '@/components/common/AppModal';
import { Button } from '@/components/common/Button';
import { FormAlert } from '@/components/common/FormAlert';
import { Input } from '@/components/common/Input';
import type { UseAppFormReturn } from '@/hooks/useAppForm';
import type { OrderFormValues } from '@/schemas/order.schema';
import type { SelectOption } from '@/types/common.types';
import type { Order } from '@/types/order.types';
import type { SelectedOrderLine } from '../useOrders.controller';
import { OrderItemsEditor } from './OrderItemsEditor';

export interface OrderFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingOrder: Order | null;
  form: UseAppFormReturn<OrderFormValues>;
  productOptions: SelectOption[];
  draftProductId: string;
  draftQuantity: string;
  selectedLines: SelectedOrderLine[];
  estimatedTotal: number;
  onDraftProductChange: (productId: string) => void;
  onDraftQuantityChange: (quantity: string) => void;
  onAddItem: () => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
}

export function OrderFormModal({
  open,
  onOpenChange,
  editingOrder,
  form,
  productOptions,
  draftProductId,
  draftQuantity,
  selectedLines,
  estimatedTotal,
  onDraftProductChange,
  onDraftQuantityChange,
  onAddItem,
  onUpdateQuantity,
  onRemoveItem,
  onSubmit,
}: OrderFormModalProps) {
  const {
    register,
    serverError,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <AppModal
      open={open}
      onOpenChange={onOpenChange}
      title={editingOrder ? `Edit Order #${editingOrder.id}` : 'Create Order'}
      description="Select products and quantities; the server computes total order value."
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="order-form"
            variant="primary"
            isLoading={isSubmitting}
          >
            {editingOrder ? 'Save Order' : 'Create Order'}
          </Button>
        </>
      }
    >
      <form
        id="order-form"
        noValidate
        onSubmit={(event) => void onSubmit(event)}
        className="space-y-4"
      >
        <FormAlert message={serverError} />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Customer ID"
            type="number"
            min="1"
            step="1"
            placeholder="e.g. 101"
            error={errors.customerId?.message}
            required
            {...register('customerId', { valueAsNumber: true })}
          />
          <Input
            label="Order Date"
            type="date"
            error={errors.orderDate?.message}
            required
            {...register('orderDate')}
          />
        </div>

        <OrderItemsEditor
          productOptions={productOptions}
          draftProductId={draftProductId}
          draftQuantity={draftQuantity}
          lines={selectedLines}
          estimatedTotal={estimatedTotal}
          error={errors.items?.message}
          onDraftProductChange={onDraftProductChange}
          onDraftQuantityChange={onDraftQuantityChange}
          onAddItem={onAddItem}
          onUpdateQuantity={onUpdateQuantity}
          onRemoveItem={onRemoveItem}
        />
      </form>
    </AppModal>
  );
}
