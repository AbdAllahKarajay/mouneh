/**
 * @module activity-log (types + API + labels)
 * @feature super-admin/activity-log
 * @purpose Read-only activity log contract: which admin did what, where, and when (concept §12).
 * @rules PROPOSED (docs/api-contracts/super-admin.md, §15 Q16). Entries are written by the
 *        Backend only; the UI never creates or simulates records.
 * @uses apiRequest
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
 * @used-by ActivityLogPage
 */
import { activityLogPreviewApi } from "@/preview/sources/super-admin.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ID, ISODate, ISODateTime } from "@/shared/types/common"
import type { PaginatedResponse, PaginationParams } from "@/shared/types/pagination"

export type ActivityLogEntry = {
  id: ID
  actor_id: ID | null
  actor_name: string
  /** Arabic description of the action from the Backend, e.g. «رفض طلب». */
  action: string
  /** Section / module, e.g. «الطلبات». */
  module: string
  /** Affected entity reference, e.g. order number. */
  target: string | null
  details: Record<string, unknown> | string | null
  created_at: ISODateTime
}

export type ActivityLogQuery = PaginationParams & {
  search?: string
  date_from?: ISODate
  date_to?: ISODate
}

/** PROPOSED path — change here only. */
export const ACTIVITY_LOG_ENDPOINT = "/admin/activity-log"

const activityLogHttpApi = {
  list(query: ActivityLogQuery, signal?: AbortSignal) {
    return apiRequest<PaginatedResponse<ActivityLogEntry>>({
      method: "GET",
      url: ACTIVITY_LOG_ENDPOINT,
      params: query,
      signal,
    })
  },
}

export type ActivityLogApi = typeof activityLogHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const activityLogApi: ActivityLogApi = PREVIEW_DATA_ENABLED ? activityLogPreviewApi : activityLogHttpApi

export const activityLogLabels = {
  searchPlaceholder: "ابحث بالمدير أو العملية أو العنصر…",
  empty: "لا توجد نشاطات مسجلة",
  emptyFiltered: "لا توجد نشاطات مطابقة",
  dateFrom: "من تاريخ",
  dateTo: "إلى تاريخ",
  reset: "مسح الفلاتر",
  columns: {
    time: "الوقت",
    actor: "المدير",
    action: "العملية",
    module: "القسم",
    target: "العنصر",
    details: "التفاصيل",
  },
  details: {
    title: "تفاصيل النشاط",
    extra: "معلومات إضافية",
    close: "إغلاق",
  },
  readOnly: "السجل للقراءة فقط ويُنشأ من الخادم تلقائياً.",
} as const
