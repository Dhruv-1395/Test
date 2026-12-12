import * as React from 'react';
import { UiInput, type UiInputProps } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface InputProps extends UiInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      error,
      helperText,
      required,
      disabled,
      leftIcon,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label ? (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-slate-700"
          >
            {label}
            {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
          </label>
        ) : null}
        <div className="relative flex items-center">
          {leftIcon ? (
            <span className="pointer-events-none absolute left-3 flex items-center text-slate-400">
              {leftIcon}
            </span>
          ) : null}
          <UiInput
            id={inputId}
            ref={ref}
            disabled={disabled}
            aria-required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              leftIcon ? 'pl-9' : '',
              error
                ? 'border-rose-400 focus-visible:border-rose-500 focus-visible:ring-rose-500/20'
                : '',
              className,
            )}
            {...props}
          />
        </div>
        {error ? (
          <p className="text-xs text-rose-600">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-slate-500">{helperText}</p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
