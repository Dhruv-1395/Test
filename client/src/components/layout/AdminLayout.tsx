import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';

interface RouteMeta {
  breadcrumb: string;
  title: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/dashboard': {
    breadcrumb: 'Dashboard',
    title: 'Catalog Overview',
  },
  '/products': {
    breadcrumb: 'Products',
    title: 'Product Management',
  },
  '/categories': {
    breadcrumb: 'Categories',
    title: 'Category Management',
  },
  '/orders': {
    breadcrumb: 'Orders',
    title: 'Order Management',
  },
  '/settings': {
    breadcrumb: 'Settings',
    title: 'API & Connection',
  },
};

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const meta = ROUTE_META[location.pathname] ?? {
    breadcrumb: 'Products',
    title: 'Product Management',
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <Header
          breadcrumb={meta.breadcrumb}
          title={meta.title}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
