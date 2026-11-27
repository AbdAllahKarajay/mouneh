/**
 * @service dashboardApi
 * @feature dashboard-home
 * @purpose Loads the Dashboard Summary (stats, attention, recent orders, upcoming deliveries).
 * @data DashboardSummary (PROPOSED, docs/api-contracts/dashboard.md). Path suggested by plan §11.5.
 * @rules No UI logic; no local aggregation of numbers from several endpoints.
 * @uses apiRequest
 * @used-by useDashboardSummary
 */
import type { DashboardSummary } from "@/features/dashboard-home/types/dashboard.types"
import { apiRequest } from "@/shared/lib/api/api-client"

export const DASHBOARD_ENDPOINTS = {
  summary: "/admin/dashboard/stats",
} as const

export const dashboardApi = {
  summary(signal?: AbortSignal) {
    return apiRequest<DashboardSummary>({ method: "GET", url: DASHBOARD_ENDPOINTS.summary, signal })
  },
}
