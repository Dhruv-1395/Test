import { Box, DollarSign, ShoppingCart, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UiCard, UiCardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  totalOrders: number;
  recentOrderVolume: number;
  lowStockCount: number;
}

export interface DashboardStatsGridProps {
  metrics: DashboardStats;
  isLoading: boolean;
}

export function DashboardStatsGrid({
  metrics,
  isLoading,
}: DashboardStatsGridProps) {
  const statCards = [
    {
      label: 'Total Products',
      value: String(metrics.totalProducts),
      helper: `${metrics.lowStockCount} low stock alerts`,
      icon: Box,
      iconBg: 'bg-indigo-50 text-[#3b28cc]',
      to: '/products',
    },
    {
      label: 'Categories',
      value: String(metrics.totalCategories),
      helper: 'Active catalog taxonomy',
      icon: Tag,
      iconBg: 'bg-violet-50 text-violet-700',
      to: '/categories',
    },
    {
      label: 'Total Orders',
      value: String(metrics.totalOrders),
      helper: 'Recorded in database',
      icon: ShoppingCart,
      iconBg: 'bg-sky-50 text-sky-700',
      to: '/orders',
    },
    {
      label: 'Recent Order Volume',
      value: formatCurrency(metrics.recentOrderVolume),
      helper: 'Latest 5 orders combined',
      icon: DollarSign,
      iconBg: 'bg-emerald-50 text-emerald-700',
      to: '/orders',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <Link key={card.label} to={card.to} className="group block">
            <UiCard className="transition-shadow group-hover:shadow-sm">
              <UiCardContent className="flex items-start justify-between p-5">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    {card.label}
                  </div>
                  <div className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {isLoading ? (
                      <span className="inline-block h-7 w-16 animate-pulse rounded bg-slate-100" />
                    ) : (
                      card.value
                    )}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {card.helper}
                  </div>
                </div>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </UiCardContent>
            </UiCard>
          </Link>
        );
      })}
    </div>
  );
}
