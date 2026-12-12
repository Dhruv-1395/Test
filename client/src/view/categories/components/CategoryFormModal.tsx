import type { BaseSyntheticEvent } from 'react';
import { AppModal } from '@/components/common/AppModal';
import { Button } from '@/components/common/Button';
import { FormAlert } from '@/components/common/FormAlert';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import type { UseAppFormReturn } from '@/hooks/useAppForm';
import type { CategoryFormValues } from '@/schemas/category.schema';
import type { Category } from '@/types/category.types';

export interface CategoryFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCategory: Category | null;
  form: UseAppFormReturn<CategoryFormValues>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
}

export function CategoryFormModal({
  open,
  onOpenChange,
  editingCategory,
  form,
  onSubmit,
}: CategoryFormModalProps) {
  const {
    register,
    serverError,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <AppModal
      open={open}
      onOpenChange={onOpenChange}
      title={editingCategory ? 'Edit Category' : 'Create Category'}
      description="Category names must be unique across your catalog."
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
            form="category-form"
            variant="primary"
            isLoading={isSubmitting}
          >
            {editingCategory ? 'Save Changes' : 'Create Category'}
          </Button>
        </>
      }
    >
      <form
        id="category-form"
        noValidate
        onSubmit={(event) => void onSubmit(event)}
        className="space-y-4"
      >
        <FormAlert message={serverError} />

        <Input
          label="Category Name"
          placeholder="e.g. Audio & Studio"
          error={errors.name?.message}
          required
          {...register('name')}
        />

        <Textarea
          label="Description"
          placeholder="Optional description for products in this category..."
          error={errors.description?.message}
          {...register('description')}
        />
      </form>
    </AppModal>
  );
}
