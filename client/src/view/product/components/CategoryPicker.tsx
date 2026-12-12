import { cn } from '@/lib/utils';
import type { Category } from '@/types/category.types';

export interface CategoryPickerProps {
  availableCategories: Category[];
  selectedCategoryIds: number[];
  onToggleCategory: (categoryId: number) => void;
  error?: string;
}

export function CategoryPicker({
  availableCategories,
  selectedCategoryIds,
  onToggleCategory,
  error,
}: CategoryPickerProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-slate-700">
        Categories<span className="ml-0.5 text-rose-500">*</span>
      </span>
      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 p-3">
        {availableCategories.length === 0 ? (
          <span className="text-xs text-slate-500">
            No categories available. Create a category first.
          </span>
        ) : (
          availableCategories.map((category) => {
            const selected = selectedCategoryIds.includes(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onToggleCategory(category.id)}
                className={cn(
                  'cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors',
                  selected
                    ? 'bg-[#3b28cc] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700',
                )}
              >
                {category.name}
              </button>
            );
          })
        )}
      </div>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
