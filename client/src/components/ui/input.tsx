import * as React from 'react';
import { cn } from '@/lib/utils';

export type UiInputProps = React.InputHTMLAttributes<HTMLInputElement>;

const UiInput = React.forwardRef<HTMLInputElement, UiInputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          'flex h-9 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/25 focus-visible:border-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
          className,
        )}
        {...props}
      />
    );
  },
);
UiInput.displayName = 'UiInput';

export { UiInput };
