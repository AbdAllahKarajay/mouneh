/**
 * @data preview activity log
 * @feature preview (TEMPORARY)
 * @purpose A few activity entries so the activity log page can be previewed.
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 * @used-by src/preview/sources/activity-log.preview.ts
 */
import type { ActivityLogEntry } from "@/features/admins/activity-log/activity-log"

export const PREVIEW_ACTIVITY: ActivityLogEntry[] = [
  { id: "act-5", actor_id: "adm-2", actor_name: "هبة خليل", action: "تحويل الطلب إلى «قيد التحضير»", module: "الطلبات", target: "MG-1032", details: { from: "confirmed", to: "preparing" }, created_at: "2026-11-28T07:00:00+03:00" },
  { id: "act-4", actor_id: "adm-2", actor_name: "هبة خليل", action: "قبول طلب", module: "الطلبات", target: "MG-1035", details: { status: "confirmed" }, created_at: "2026-11-28T09:30:00+03:00" },
  { id: "act-3", actor_id: "adm-3", actor_name: "عمر نصّار", action: "تسجيل شحنة", module: "الطلبات", target: "MG-1029", details: { company: "أرامكس", tracking: "AWB 3021 7788 45" }, created_at: "2026-11-26T12:10:00+03:00" },
]
