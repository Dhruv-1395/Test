import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { UiButton, type UiButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary';

export interface ButtonProps extends Omit<UiButtonProps, 'variant'> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  tone?: 'default' | 'danger';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      tone = 'default',
      disabled,
      className,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const dangerClass =
      tone === 'danger'
        ? variant === 'primary'
          ? 'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800'
          : variant === 'secondary'
            ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
            : 'text-rose-600 hover:bg-rose-50 hover:text-rose-700'
        : '';

    return (
      <UiButton
        ref={ref}
        type={type}
        variant={variant}
        size={size}
        disabled={disabled || isLoading}
        className={cn(dangerClass, className)}
        {...props}
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {children}
      </UiButton>
    );
  },
);

Button.displayName = 'Button';
