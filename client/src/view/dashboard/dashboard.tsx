import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { PageHeader } from '@/components/common/PageHeader';
import { DashboardStatsGrid } from './components/DashboardStatsGrid';
import { LowStockCard } from './components/LowStockCard';
import { RecentOrdersCard } from './components/RecentOrdersCard';
import { SystemHealthCard } from './components/SystemHealthCard';
import { useDashboardController } from './useDashboard.controller';

export default function DashboardView() {
  const {
    metrics,
    recentOrders,
    lowStockProducts,
    isLoading,
    errorMessage,
    systemHealth,
  } = useDashboardController();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catalog Overview"
        description="Live summary of products, categories, and orders from your .NET Core API."
        actions={
          <Link to="/products">
            <Button variant="primary">
              Manage Products
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      {errorMessage ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      <DashboardStatsGrid metrics={metrics} isLoading={isLoading} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <RecentOrdersCard orders={recentOrders} isLoading={isLoading} />
        <div className="space-y-5">
          <SystemHealthCard {...systemHealth} />
          <LowStockCard products={lowStockProducts} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
