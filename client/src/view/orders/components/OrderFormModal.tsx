import type { BaseSyntheticEvent } from 'react';
import { AppModal } from '@/components/common/AppModal';
import { Button } from '@/components/common/Button';
import { FormAlert } from '@/components/common/FormAlert';
import { Input } from '@/components/common/Input';
import type { UseAppFormReturn } from '@/hooks/useAppForm';
import type { OrderFormValues } from '@/schemas/order.schema';
import type { Order } from '@/types/order.types';

export interface OrderFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingOrder: Order | null;
  form: UseAppFormReturn<OrderFormValues>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
}

export function OrderFormModal({
  open,
  onOpenChange,
  editingOrder,
  form,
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
      description="Enter customer ID, order value, and order date."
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Order Value (INR)"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="250.00"
            error={errors.orderValue?.message}
            required
            {...register('orderValue', { valueAsNumber: true })}
          />
          <Input
            label="Order Date"
            type="date"
            error={errors.orderDate?.message}
            required
            {...register('orderDate')}
          />
        </div>
      </form>
    </AppModal>
  );
}
