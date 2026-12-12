import { API_BASE_URL } from '@/lib/apiClient';
import { useHealthQuery } from '@/queries/health.queries';

export function useSettingsController() {
  const healthQuery = useHealthQuery();

  return {
    apiBaseUrl: API_BASE_URL,
    swaggerUrl: `${API_BASE_URL}/swagger`,
    isConnected: healthQuery.isSuccess,
    isChecking: healthQuery.isFetching,
    healthStatus: healthQuery.data,
    errorMessage: healthQuery.isError
      ? `Unable to reach ${API_BASE_URL}/health. Ensure the .NET Core server is running.`
      : null,
    recheckConnection: () => void healthQuery.refetch(),
  };
}
