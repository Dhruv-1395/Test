import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { queryClient } from '@/lib/queryClient';
import CategoriesView from '@/view/categories';
import DashboardView from '@/view/dashboard';
import OrdersView from '@/view/orders';
import ProductView from '@/view/product';
import SettingsView from '@/view/settings';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="/products" replace />} />
            <Route path="/dashboard" element={<DashboardView />} />
            <Route path="/products" element={<ProductView />} />
            <Route path="/categories" element={<CategoriesView />} />
            <Route path="/orders" element={<OrdersView />} />
            <Route path="/settings" element={<SettingsView />} />
            <Route path="*" element={<Navigate to="/products" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
