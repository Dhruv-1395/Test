import * as React from 'react';
import { UiTextarea, type UiTextareaProps } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export interface TextareaProps extends UiTextareaProps {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id,
      label,
      error,
      helperText,
      required,
      disabled,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label ? (
          <label
            htmlFor={textareaId}
            className="text-xs font-medium text-slate-700"
          >
            {label}
            {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
          </label>
        ) : null}
        <UiTextarea
          id={textareaId}
          ref={ref}
          disabled={disabled}
          aria-required={required}
          aria-invalid={Boolean(error)}
          className={cn(
            error
              ? 'border-rose-400 focus-visible:border-rose-500 focus-visible:ring-rose-500/20'
              : '',
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs text-rose-600">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-slate-500">{helperText}</p>
        ) : null}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
