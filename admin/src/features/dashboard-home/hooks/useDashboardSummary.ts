/**
 * @hook useDashboardSummary
 * @feature dashboard-home
 * @purpose Dashboard summary data and query state.
 * @data dashboardApi.summary (GET /admin/dashboard).
 * @rules No UI logic.
 * @uses useApiQuery, queryKeys, QUERY_POLICY
 * @used-by DashboardHomePage
 */
import { dashboardApi } from "@/features/dashboard-home/api/dashboard.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"

export function useDashboardSummary() {
  return useApiQuery({ queryKey: queryKeys.dashboard(), queryFn: dashboardApi.summary, policy: QUERY_POLICY.dashboard })
}
