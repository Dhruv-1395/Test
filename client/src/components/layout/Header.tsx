import {  Menu } from 'lucide-react';

export interface HeaderProps {
  breadcrumb: string;
  title: string;
  onOpenMobileMenu: () => void;
}

export function Header({ breadcrumb, title, onOpenMobileMenu }: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 sticky top-0 z-10 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Dashboard</span>
            {breadcrumb !== 'Dashboard' ? (
              <>
                <span>&gt;</span>
                <span className="font-medium text-slate-600">{breadcrumb}</span>
              </>
            ) : null}
          </div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            {title}
          </h1>
        </div>
      </div>
    </header>
  );
}
