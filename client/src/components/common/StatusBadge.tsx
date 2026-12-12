import type { ReactNode } from 'react';
import { UiBadge, type UiBadgeProps } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type BadgeTone = NonNullable<UiBadgeProps['tone']>;

export interface StatusBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function StatusBadge({
  children,
  tone = 'indigo',
  className,
}: StatusBadgeProps) {
  return (
    <UiBadge tone={tone} className={cn(className)}>
      {children}
    </UiBadge>
  );
}
