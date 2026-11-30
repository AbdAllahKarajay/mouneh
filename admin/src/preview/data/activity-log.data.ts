/**
 * @data PREVIEW_ACTIVITY
 * @feature preview (TEMPORARY)
 * @purpose A few activity entries in the raw Swagger `ActivityLog` shape, matching the preview
 *          orders and admins.
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 *        Action and entity_type values are illustrative: the real list is open (M-15).
 * @used-by src/preview/sources/activity-log.preview.ts
 */
import type { ApiSchema } from "@/shared/types/api"

export const PREVIEW_ACTIVITY: ApiSchema<"ActivityLog">[] = [
  { id: "5", user_id: "2", action: "order.status_changed", entity_type: "order", entity_id: "1032", occurred_at: "2026-11-28T07:00:00+03:00" },
  { id: "4", user_id: "3", action: "order.shipment_recorded", entity_type: "order", entity_id: "1029", occurred_at: "2026-11-26T12:10:00+03:00" },
  { id: "3", user_id: "2", action: "order.rejected", entity_type: "order", entity_id: "1020", occurred_at: "2026-11-18T14:00:00+03:00" },
  { id: "2", user_id: "dev-preview", action: "admin.disabled", entity_type: "admin", entity_id: "4", occurred_at: "2026-11-10T10:00:00+03:00" },
  { id: "1", user_id: "dev-preview", action: "admin.created", entity_type: "admin", entity_id: "3", occurred_at: "2026-10-20T14:05:00+03:00" },
]
