/**
 * @component DevPreviewBanner
 * @feature app
 * @purpose Always-visible notice while the DEV-ONLY preview session and/or the TEMPORARY
 *          preview data are active.
 * @rules Renders nothing for real sessions with real data, and in production builds.
 * @uses useAuth, PREVIEW_DATA_ENABLED
 * @used-by DashboardLayout
 */
import { FlaskConicalIcon } from "lucide-react"

import { appLabels } from "@/app/labels"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { useAuth } from "@/shared/hooks/useAuth"

export function DevPreviewBanner() {
  const { isDevPreview } = useAuth()
  if (!isDevPreview && !PREVIEW_DATA_ENABLED) return null

  return (
    <div
      role="status"
      className="flex items-start gap-2 border-b bg-warning/20 px-4 py-2 text-sm text-warning-foreground lg:px-6"
    >
      <FlaskConicalIcon className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-0.5">
        {isDevPreview && (
          <p>
            <span className="font-semibold">{appLabels.devPreview.title}</span>
            {" — "}
            {appLabels.devPreview.description}
          </p>
        )}
        {PREVIEW_DATA_ENABLED && <p>{appLabels.devPreview.dataNotice}</p>}
      </div>
    </div>
  )
}
