import { ExternalLink, RefreshCw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { UiCard, UiCardContent, UiCardHeader, UiCardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';
import { useSettingsController } from './useSettings.controller';

export default function SettingsView() {
  const {
    apiBaseUrl,
    swaggerUrl,
    isConnected,
    isChecking,
    healthStatus,
    errorMessage,
    recheckConnection,
  } = useSettingsController();

  return (
    <div className="space-y-5">
      <PageHeader
        title="API & Connection"
        description="Live .NET Core Web API connection status and environment configuration."
      />

      {errorMessage ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      <UiCard className="max-w-2xl">
        <UiCardHeader className="flex-row items-center justify-between border-b border-slate-100 pb-4">
          <UiCardTitle>Backend Connection</UiCardTitle>
          <StatusBadge tone={isConnected ? 'emerald' : 'rose'}>
            {isConnected ? 'Connected (.NET Core)' : 'Disconnected'}
          </StatusBadge>
        </UiCardHeader>
        <UiCardContent className="space-y-4 pt-5 text-sm">
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
            <span className="text-slate-500">API Base URL</span>
            <code className="font-mono text-xs font-medium text-slate-900">
              {apiBaseUrl}
            </code>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
            <span className="text-slate-500">Health Check</span>
            <span className="font-medium text-slate-800">
              {healthStatus
                ? `${healthStatus.status} (${formatDate(healthStatus.timestampUtc)})`
                : 'Not reachable'}
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Configure <code className="rounded bg-slate-100 px-1">VITE_API_BASE_URL</code> in{' '}
            <code className="rounded bg-slate-100 px-1">.env</code> to point to a
            different server address.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              variant="primary"
              isLoading={isChecking}
              onClick={recheckConnection}
            >
              <RefreshCw className="h-4 w-4" />
              Test Connection
            </Button>
            <a href={swaggerUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary">
                Open Swagger UI
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          </div>
        </UiCardContent>
      </UiCard>
    </div>
  );
}
