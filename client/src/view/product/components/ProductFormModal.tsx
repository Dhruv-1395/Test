import type { BaseSyntheticEvent } from 'react';
import { AppModal } from '@/components/common/AppModal';
import { Button } from '@/components/common/Button';
import { FormAlert } from '@/components/common/FormAlert';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import type { UseAppFormReturn } from '@/hooks/useAppForm';
import type { ProductFormValues } from '@/schemas/product.schema';
import type { Category } from '@/types/category.types';
import type { Product } from '@/types/product.types';
import { CategoryPicker } from './CategoryPicker';

export interface ProductFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct: Product | null;
  form: UseAppFormReturn<ProductFormValues>;
  availableCategories: Category[];
  selectedCategoryIds: number[];
  onToggleCategory: (categoryId: number) => void;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
}

export function ProductFormModal({
  open,
  onOpenChange,
  editingProduct,
  form,
  availableCategories,
  selectedCategoryIds,
  onToggleCategory,
  onSubmit,
}: ProductFormModalProps) {
  const {
    register,
    serverError,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <AppModal
      open={open}
      onOpenChange={onOpenChange}
      title={editingProduct ? 'Edit Product' : 'Create Product'}
      description={
        editingProduct
          ? 'Update product pricing, stock level, and category assignments.'
          : 'Add a new item to your catalog inventory.'
      }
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
            form="product-form"
            variant="primary"
            isLoading={isSubmitting}
          >
            {editingProduct ? 'Save Changes' : 'Create Product'}
          </Button>
        </>
      }
    >
      <form
        id="product-form"
        noValidate
        onSubmit={(event) => void onSubmit(event)}
        className="space-y-4"
      >
        <FormAlert message={serverError} />

        <Input
          label="Product Name"
          placeholder="e.g. Keychron Q1 Pro Mechanical Keyboard"
          error={errors.name?.message}
          required
          {...register('name')}
        />

        <Textarea
          label="Description"
          placeholder="Describe key specs, materials, and features..."
          error={errors.description?.message}
          required
          {...register('description')}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Price (INR)"
            type="number"
            step="0.01"
            min="0"
            placeholder="199.00"
            error={errors.price?.message}
            required
            {...register('price', { valueAsNumber: true })}
          />
          <Input
            label="Stock Quantity"
            type="number"
            min="0"
            step="1"
            placeholder="42"
            error={errors.stockQuantity?.message}
            required
            {...register('stockQuantity', { valueAsNumber: true })}
          />
        </div>

        <CategoryPicker
          availableCategories={availableCategories}
          selectedCategoryIds={selectedCategoryIds}
          onToggleCategory={onToggleCategory}
          error={errors.categoryIds?.message}
        />
      </form>
    </AppModal>
  );
}
