import { Activity, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { UiCard, UiCardContent, UiCardHeader, UiCardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

export interface SystemHealthProps {
  apiBaseUrl: string;
  isConnected: boolean;
  isChecking: boolean;
  statusText: string;
  timestampUtc: string | null;
  hasDataErrors: boolean;
  onRefresh: () => void;
}

export function SystemHealthCard({
  apiBaseUrl,
  isConnected,
  isChecking,
  statusText,
  timestampUtc,
  hasDataErrors,
  onRefresh,
}: SystemHealthProps) {
  return (
    <UiCard>
      <UiCardHeader className="flex-row items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#3b28cc]" />
          <UiCardTitle>System Health</UiCardTitle>
        </div>
        <StatusBadge tone={isConnected ? 'emerald' : 'rose'}>
          {isConnected ? statusText : 'Offline'}
        </StatusBadge>
      </UiCardHeader>
      <UiCardContent className="space-y-3 pt-4 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">API Endpoint</span>
          <code className="truncate rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-800">
            {apiBaseUrl}
          </code>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Catalog Feeds</span>
          <StatusBadge tone={hasDataErrors ? 'amber' : 'emerald'}>
            {hasDataErrors ? 'Degraded' : 'Operational'}
          </StatusBadge>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Last Heartbeat</span>
          <span className="font-medium text-slate-700">
            {timestampUtc ? formatDate(timestampUtc) : '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Button
            variant="secondary"
            size="sm"
            isLoading={isChecking}
            onClick={onRefresh}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Check Health
          </Button>
          <Link
            to="/settings"
            className="font-medium text-[#3b28cc] hover:underline"
          >
            API Settings
          </Link>
        </div>
      </UiCardContent>
    </UiCard>
  );
}
