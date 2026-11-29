/**
 * @source activityLogPreviewApi
 * @feature preview (TEMPORARY)
 * @purpose Preview implementation of the activity log service (same interface, local data).
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 * @used-by features/admins/activity-log/activity-log.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { ActivityLogApi } from "@/features/admins/activity-log/activity-log"
import { PREVIEW_ACTIVITY } from "@/preview/data/activity-log.data"
import { matchesText, paginate, previewDelay } from "@/preview/preview-helpers"

export const activityLogPreviewApi: ActivityLogApi = {
  list(query, signal) {
    const rows = PREVIEW_ACTIVITY.filter((entry) => {
      const day = entry.created_at.slice(0, 10)
      return (
        matchesText([entry.actor_name, entry.action, entry.module, entry.target], query.search) &&
        (!query.date_from || day >= query.date_from) &&
        (!query.date_to || day <= query.date_to)
      )
    })
    return previewDelay(paginate(rows, query.page, query.limit), signal)
  },
}
