import { ArrowDownAZ, ArrowUpAZ } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Select } from '@/components/common/Select';
import type { SortDirection } from '@/components/common/SortableHeader';
import type { SelectOption } from '@/types/common.types';

export interface TableSortControlProps {
  sortBy: string;
  sortOrder: SortDirection;
  options: SelectOption[];
  onSortByChange: (field: string) => void;
  onToggleOrder: () => void;
}

export function TableSortControl({
  sortBy,
  sortOrder,
  options,
  onSortByChange,
  onToggleOrder,
}: TableSortControlProps) {
  return (
    <div className="flex items-center gap-1.5">
      <Select
        value={sortBy}
        onValueChange={onSortByChange}
        options={options}
        triggerClassName="w-40"
      />
      <Button
        variant="secondary"
        size="icon"
        onClick={onToggleOrder}
        title={sortOrder === 'asc' ? 'Ascending (click to reverse)' : 'Descending (click to reverse)'}
        aria-label={`Sort direction: ${sortOrder === 'asc' ? 'ascending' : 'descending'}`}
        className="h-9 w-9"
      >
        {sortOrder === 'asc' ? (
          <ArrowUpAZ className="h-4 w-4 text-[#3b28cc]" />
        ) : (
          <ArrowDownAZ className="h-4 w-4 text-[#3b28cc]" />
        )}
      </Button>
    </div>
  );
}
