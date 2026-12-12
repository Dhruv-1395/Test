import * as React from 'react';
import {
  UiSelect,
  UiSelectContent,
  UiSelectItem,
  UiSelectTrigger,
  UiSelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { SelectOption } from '@/types/common.types';

export interface SelectProps {
  label?: string;
  placeholder?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  disabled?: boolean;
  required?: boolean;
  error?: string;
  className?: string;
  triggerClassName?: string;
}

export function Select({
  label,
  placeholder = 'Select an option',
  value,
  onValueChange,
  options,
  disabled,
  required,
  error,
  className,
  triggerClassName,
}: SelectProps) {
  const selectId = React.useId();

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? (
        <label
          htmlFor={selectId}
          className="text-xs font-medium text-slate-700"
        >
          {label}
          {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
        </label>
      ) : null}
      <UiSelect value={value} onValueChange={onValueChange} disabled={disabled}>
        <UiSelectTrigger
          id={selectId}
          aria-invalid={Boolean(error)}
          className={cn(
            error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : '',
            triggerClassName,
          )}
        >
          <UiSelectValue placeholder={placeholder} />
        </UiSelectTrigger>
        <UiSelectContent>
          {options.map((option) => (
            <UiSelectItem key={option.value} value={option.value}>
              {option.label}
            </UiSelectItem>
          ))}
        </UiSelectContent>
      </UiSelect>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
