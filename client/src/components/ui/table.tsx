import * as React from 'react';
import { cn } from '@/lib/utils';

const UiTable = React.forwardRef<
  HTMLTableElement,
  React.TableHTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-x-auto">
    <table
      ref={ref}
      className={cn('w-full caption-bottom text-sm', className)}
      {...props}
    />
  </div>
));
UiTable.displayName = 'UiTable';

const UiTableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn('border-y border-slate-200 bg-slate-50/60', className)}
    {...props}
  />
));
UiTableHeader.displayName = 'UiTableHeader';

const UiTableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn('[&_tr:last-child]:border-0', className)}
    {...props}
  />
));
UiTableBody.displayName = 'UiTableBody';

const UiTableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      'border-b border-slate-100 transition-colors hover:bg-slate-50/70',
      className,
    )}
    {...props}
  />
));
UiTableRow.displayName = 'UiTableRow';

const UiTableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      'h-10 px-5 text-left align-middle text-xs font-medium text-slate-500',
      className,
    )}
    {...props}
  />
));
UiTableHead.displayName = 'UiTableHead';

const UiTableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn('px-5 py-3.5 align-middle text-sm text-slate-700', className)}
    {...props}
  />
));
UiTableCell.displayName = 'UiTableCell';

export {
  UiTable,
  UiTableHeader,
  UiTableBody,
  UiTableRow,
  UiTableHead,
  UiTableCell,
};
