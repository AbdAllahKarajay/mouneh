/**
 * @service dashboardApi
 * @feature dashboard-home
 * @purpose Loads the Dashboard Summary (stats, attention, recent orders, upcoming deliveries).
 * @data DashboardSummary (PROPOSED, docs/api-contracts/dashboard.md). Path suggested by plan §11.5.
 * @rules No UI logic; no local aggregation of numbers from several endpoints.
 * @uses apiRequest
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
 * @used-by useDashboardSummary
 */
import type { DashboardSummary } from "@/features/dashboard-home/types/dashboard.types"
import { dashboardPreviewApi } from "@/preview/sources/dashboard.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"

export const DASHBOARD_ENDPOINTS = {
  summary: "/admin/dashboard/stats",
} as const

const dashboardHttpApi = {
  summary(signal?: AbortSignal) {
    return apiRequest<DashboardSummary>({ method: "GET", url: DASHBOARD_ENDPOINTS.summary, signal })
  },
}

export type DashboardApi = typeof dashboardHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const dashboardApi: DashboardApi = PREVIEW_DATA_ENABLED ? dashboardPreviewApi : dashboardHttpApi
