import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SortDirection = 'asc' | 'desc';

export interface SortableHeaderProps {
  label: string;
  active: boolean;
  direction?: SortDirection;
  alignClassName?: string;
  onClick: () => void;
}

export function SortableHeader({
  label,
  active,
  direction,
  alignClassName,
  onClick,
}: SortableHeaderProps) {
  const Icon = !active
    ? ArrowUpDown
    : direction === 'asc'
      ? ArrowUp
      : ArrowDown;

  return (
    <button
      type="button"
      onClick={onClick}
      title={`Sort by ${label}`}
      className={cn(
        '-mx-1.5 inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-1.5 py-1 font-medium transition-colors hover:bg-slate-100 hover:text-slate-900',
        active ? 'bg-[#eef2ff] text-[#3b28cc]' : 'text-slate-600',
        alignClassName?.includes('text-right') && 'ml-auto justify-end',
        alignClassName?.includes('text-center') && 'mx-auto justify-center',
      )}
    >
      <span>{label}</span>
      <Icon
        className={cn(
          'h-3.5 w-3.5 shrink-0',
          active ? 'text-[#3b28cc]' : 'text-slate-500',
        )}
      />
    </button>
  );
}
