import * as React from 'react';
import { cn } from '@/lib/utils';

export type UiTextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const UiTextarea = React.forwardRef<HTMLTextAreaElement, UiTextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'flex min-h-[88px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/25 focus-visible:border-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
          className,
        )}
        {...props}
      />
    );
  },
);
UiTextarea.displayName = 'UiTextarea';

export { UiTextarea };
