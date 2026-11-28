/**
 * @source system / payment / commission / activity preview sources
 * @feature preview (TEMPORARY)
 * @purpose Read-only preview data for the remaining Super Admin pages.
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 *        Saving settings is NOT simulated: it fails with "not available in preview".
 * @used-by the matching feature services (only when PREVIEW_DATA_ENABLED)
 */
import type { ActivityLogApi } from "@/features/super-admin/activity-log/activity-log"
import type { CommissionApi } from "@/features/super-admin/commission/commission"
import type { PaymentSettingsApi } from "@/features/super-admin/payment-settings/payment-settings"
import type { SystemSettingsApi } from "@/features/super-admin/system-settings/system-settings"
import {
  PREVIEW_ACTIVITY,
  PREVIEW_COMMISSION,
  PREVIEW_PAYMENT_SETTINGS,
  PREVIEW_SYSTEM_SETTINGS,
} from "@/preview/data/settings.data"
import { matchesText, paginate, previewDelay, previewUnavailable } from "@/preview/preview-helpers"

export const systemSettingsPreviewApi: SystemSettingsApi = {
  get: (signal) => previewDelay(PREVIEW_SYSTEM_SETTINGS, signal),
  update: () => previewUnavailable(),
}

export const paymentSettingsPreviewApi: PaymentSettingsApi = {
  get: (signal) => previewDelay(PREVIEW_PAYMENT_SETTINGS, signal),
  setMethodEnabled: () => previewUnavailable(),
  updateDeadlines: () => previewUnavailable(),
}

export const commissionPreviewApi: CommissionApi = {
  get: (signal) => previewDelay(PREVIEW_COMMISSION, signal),
  update: () => previewUnavailable(),
}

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
