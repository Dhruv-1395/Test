import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';

export interface TableRowActionsProps {
  itemLabel: string;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function TableRowActions({
  itemLabel,
  onView,
  onEdit,
  onDelete,
}: TableRowActionsProps) {
  return (
    <div className="inline-flex items-center justify-end gap-1">
      {onView ? (
        <Button
          variant="tertiary"
          size="icon"
          onClick={onView}
          aria-label={`View ${itemLabel}`}
          title="View details"
        >
          <Eye className="h-4 w-4 text-slate-500" />
        </Button>
      ) : null}
      {onEdit ? (
        <Button
          variant="tertiary"
          size="icon"
          onClick={onEdit}
          aria-label={`Edit ${itemLabel}`}
          title="Edit"
        >
          <Pencil className="h-4 w-4 text-slate-500" />
        </Button>
      ) : null}
      {onDelete ? (
        <Button
          variant="tertiary"
          size="icon"
          tone="danger"
          onClick={onDelete}
          aria-label={`Delete ${itemLabel}`}
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}
