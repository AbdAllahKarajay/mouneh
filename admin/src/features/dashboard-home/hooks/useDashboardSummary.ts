/**
 * @hook useDashboardSummary
 * @feature dashboard-home
 * @purpose Dashboard Summary data and query state.
 * @data dashboardApi.summary through useApiQuery.
 * @rules No UI logic.
 * @used-by DashboardHomePage
 */
import { useCallback } from "react"

import { dashboardApi } from "@/features/dashboard-home/api/dashboard.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export function useDashboardSummary() {
  const fetcher = useCallback((signal: AbortSignal) => dashboardApi.summary(signal), [])
  return useApiQuery("dashboard:summary", fetcher)
}
