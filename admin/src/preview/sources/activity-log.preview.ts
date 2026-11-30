/**
 * @source activityLogPreviewTransport
 * @feature preview (TEMPORARY)
 * @purpose Serves PREVIEW_ACTIVITY through the activity log transport (raw Swagger shape),
 *          with the admin / date filters and paging applied like the Backend.
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 * @used-by features/admins/activity-log/activity-log.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { ActivityLogTransport } from "@/features/admins/activity-log/activity-log"
import { PREVIEW_ACTIVITY } from "@/preview/data/activity-log.data"
import { paginate, previewDelay } from "@/preview/preview-helpers"

export const activityLogPreviewTransport: ActivityLogTransport = {
  list(query, signal) {
    const rows = PREVIEW_ACTIVITY.filter((entry) => {
      const day = entry.occurred_at.slice(0, 10)
      return (
        (!query.user_id || entry.user_id === query.user_id) &&
        (!query.date_from || day >= query.date_from) &&
        (!query.date_to || day <= query.date_to)
      )
    })
    return previewDelay(paginate(rows, query.page, query.limit), signal)
  },
}
