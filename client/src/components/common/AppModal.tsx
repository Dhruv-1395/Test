import * as React from 'react';
import {
  UiDialog,
  UiDialogContent,
  UiDialogDescription,
  UiDialogFooter,
  UiDialogHeader,
  UiDialogTitle,
} from '@/components/ui/dialog';
import {
  UiDrawer,
  UiDrawerContent,
  UiDrawerDescription,
  UiDrawerFooter,
  UiDrawerHeader,
  UiDrawerTitle,
} from '@/components/ui/drawer';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';

export interface AppModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const DESKTOP_SIZE_CLASSES: Record<NonNullable<AppModalProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

/**
 * Responsive application modal:
 * - Desktop (>= 768px): Centered shadcn/ui Dialog
 * - Mobile (< 768px): Bottom-anchored Drawer sheet
 */
export function AppModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
  className,
}: AppModalProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return (
      <UiDialog open={open} onOpenChange={onOpenChange}>
        <UiDialogContent className={cn(DESKTOP_SIZE_CLASSES[size], className)}>
          <UiDialogHeader>
            <UiDialogTitle>{title}</UiDialogTitle>
            {description ? (
              <UiDialogDescription>{description}</UiDialogDescription>
            ) : null}
          </UiDialogHeader>
          <div className="max-h-[70vh] overflow-y-auto pr-1">{children}</div>
          {footer ? <UiDialogFooter>{footer}</UiDialogFooter> : null}
        </UiDialogContent>
      </UiDialog>
    );
  }

  return (
    <UiDrawer open={open} onOpenChange={onOpenChange}>
      <UiDrawerContent className={className}>
        <UiDrawerHeader>
          <UiDrawerTitle>{title}</UiDrawerTitle>
          {description ? (
            <UiDrawerDescription>{description}</UiDrawerDescription>
          ) : null}
        </UiDrawerHeader>
        <div className="flex-1 overflow-y-auto px-5 py-2">{children}</div>
        {footer ? <UiDrawerFooter>{footer}</UiDrawerFooter> : null}
      </UiDrawerContent>
    </UiDrawer>
  );
}
