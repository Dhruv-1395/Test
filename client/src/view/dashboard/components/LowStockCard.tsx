import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/common/StatusBadge';
import { UiCard, UiCardContent, UiCardHeader, UiCardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/types/product.types';

export interface LowStockCardProps {
  products: Product[];
  isLoading: boolean;
}

export function LowStockCard({ products, isLoading }: LowStockCardProps) {
  return (
    <UiCard>
      <UiCardHeader className="flex-row items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <UiCardTitle>Low Stock Alerts</UiCardTitle>
        </div>
        <Link
          to="/products"
          className="text-xs font-medium text-[#3b28cc] hover:underline"
        >
          Restock
        </Link>
      </UiCardHeader>
      <UiCardContent className="p-0">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-10 w-full animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            All products are well-stocked.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-slate-900">
                    {product.name}
                  </div>
                  <div className="text-xs text-slate-400">
                    {formatCurrency(product.price)}
                  </div>
                </div>
                <StatusBadge
                  tone={product.stockQuantity === 0 ? 'rose' : 'amber'}
                  className="tabular-nums"
                >
                  {product.stockQuantity} left
                </StatusBadge>
              </div>
            ))}
          </div>
        )}
      </UiCardContent>
    </UiCard>
  );
}
