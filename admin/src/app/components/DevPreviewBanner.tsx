/**
 * @component DevPreviewBanner
 * @feature app
 * @purpose Always-visible notice while the DEV-ONLY preview session is active.
 * @rules Renders nothing for real (Backend) sessions and in production builds.
 * @uses useAuth
 * @used-by DashboardLayout
 */
import { FlaskConicalIcon } from "lucide-react"

import { appLabels } from "@/app/labels"
import { useAuth } from "@/shared/hooks/useAuth"

export function DevPreviewBanner() {
  const { isDevPreview } = useAuth()
  if (!isDevPreview) return null

  return (
    <div
      role="status"
      className="flex items-start gap-2 border-b bg-warning/20 px-4 py-2 text-sm text-warning-foreground lg:px-6"
    >
      <FlaskConicalIcon className="mt-0.5 size-4 shrink-0" />
      <p>
        <span className="font-semibold">{appLabels.devPreview.title}</span>
        {" — "}
        {appLabels.devPreview.description}
      </p>
    </div>
  )
}
