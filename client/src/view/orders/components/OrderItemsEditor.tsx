import { Minus, Plus, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { formatCurrency } from '@/lib/utils';
import type { SelectOption } from '@/types/common.types';
import type { SelectedOrderLine } from '../useOrders.controller';

export interface OrderItemsEditorProps {
  productOptions: SelectOption[];
  draftProductId: string;
  draftQuantity: string;
  lines: SelectedOrderLine[];
  estimatedTotal: number;
  error?: string;
  onDraftProductChange: (productId: string) => void;
  onDraftQuantityChange: (quantity: string) => void;
  onAddItem: () => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
}

export function OrderItemsEditor({
  productOptions,
  draftProductId,
  draftQuantity,
  lines,
  estimatedTotal,
  error,
  onDraftProductChange,
  onDraftQuantityChange,
  onAddItem,
  onUpdateQuantity,
  onRemoveItem,
}: OrderItemsEditorProps) {
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 p-3.5">
      <div className="text-xs font-medium text-slate-700">
        Order Products<span className="ml-0.5 text-rose-500">*</span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <Select
          label="Product"
          placeholder={productOptions.length === 0 ? 'No products available' : 'Select a product'}
          value={draftProductId}
          onValueChange={onDraftProductChange}
          options={productOptions}
          disabled={productOptions.length === 0}
          className="flex-1"
        />
        <Input
          label="Qty"
          type="number"
          min="1"
          step="1"
          value={draftQuantity}
          onChange={(e) => onDraftQuantityChange(e.target.value)}
          containerClassName="w-24"
        />
        <Button
          variant="secondary"
          onClick={onAddItem}
          disabled={!draftProductId}
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>

      {lines.length > 0 ? (
        <div className="divide-y divide-slate-100 rounded-md border border-slate-200 bg-slate-50/60">
          {lines.map((line) => (
            <div key={line.productId} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-slate-800">{line.productName}</div>
                <div className="text-slate-500">{formatCurrency(line.unitPrice)} each</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(line.productId, line.quantity - 1)}
                  disabled={line.quantity <= 1}
                  className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  aria-label={`Decrease ${line.productName} quantity`}
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-6 text-center font-semibold tabular-nums text-slate-800">{line.quantity}</span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(line.productId, line.quantity + 1)}
                  className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                  aria-label={`Increase ${line.productName} quantity`}
                >
                  <Plus className="h-3 w-3" />
                </button>
                <span className="ml-2 w-24 text-right font-semibold tabular-nums text-slate-900">
                  {formatCurrency(line.lineTotal)}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveItem(line.productId)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  aria-label={`Remove ${line.productName}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-slate-900">
            <span>Calculated Order Total (INR)</span>
            <span className="tabular-nums text-[#3b28cc]">{formatCurrency(estimatedTotal)}</span>
          </div>
        </div>
      ) : null}

      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
