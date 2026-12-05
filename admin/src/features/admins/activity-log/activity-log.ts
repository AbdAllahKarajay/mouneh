/**
 * @module activity-log (types + API + labels)
 * @feature admins/activity-log
 * @purpose Read-only admin activity log (concept §25): who did what, on which entity, when.
 * @data Swagger GET /super-admin/activity-logs → ActivityLog { id, user_id, action, entity_type?,
 *       entity_id?, occurred_at }, newest first, paged.
 * @rules - Entries are written by the Backend only; the UI never creates or simulates records.
 *        - The log returns only `user_id` (no admin name) and the logged actions / entity types
 *          are open on the Backend (M-15, §12 Q21): names come from the admins list, and unknown
 *          action / entity values are shown as sent.
 * @uses apiRequest
 * @used-by ActivityLogPage
 */
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ApiQuery, ApiSchema } from "@/shared/types/api"

export type ActivityLogEntry = ApiSchema<"ActivityLog">
export type ActivityLogQuery = NonNullable<ApiQuery<"superListActivityLogs">> & { page: number; limit: number }

const ACTIVITY_LOG_ENDPOINT = "/super-admin/activity-logs"

const transport = {
  list: (query: ActivityLogQuery, signal?: AbortSignal) =>
    apiRequest<ApiSchema<"ActivityLogPage">>({ method: "GET", url: ACTIVITY_LOG_ENDPOINT, params: query, signal }),
}

export const activityLogApi = { list: transport.list }

/** Display names for the entity types named in concept §25; other values are shown as sent. */
const entityTypeLabels: Record<string, string> = {
  order: "طلب",
  product: "منتج",
  grandma: "جدة",
  subscription: "اشتراك",
  admin: "مدير",
}

export function entityTypeLabel(value: string | null | undefined): string | null {
  if (!value) return null
  return entityTypeLabels[value] ?? value
}

/** Arabic verb for the last part of an action code (e.g. "order.status.update" → تعديل); others: null. */
const actionVerbs: Record<string, { label: string; tone: "add" | "edit" | "remove" }> = {
  create: { label: "إضافة", tone: "add" },
  update: { label: "تعديل", tone: "edit" },
  delete: { label: "حذف", tone: "remove" },
}

export function actionVerb(action: string) {
  return actionVerbs[action.split(".").at(-1) ?? ""] ?? null
}

export const activityLogLabels = {
  empty: "لا توجد نشاطات مسجلة",
  emptyFiltered: "لا توجد نشاطات مطابقة",
  admin: "المدير",
  dateFrom: "من تاريخ",
  dateTo: "إلى تاريخ",
  reset: "مسح الفلاتر",
  all: "الكل",
  unknownAdmin: (id: string) => `مدير #${id}`,
  columns: {
    time: "الوقت",
    actor: "المدير",
    action: "العملية",
    entity: "العنصر المتأثر",
  },
  readOnly: "السجل للقراءة فقط ويُنشأ من الخادم تلقائياً.",
} as const
