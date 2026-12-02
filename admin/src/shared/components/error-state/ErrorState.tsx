/**
 * @component ErrorState
 * @feature shared
 * @purpose Error message with an optional retry action.
 * @props title, description (Arabic defaults), onRetry, isRetrying, bordered.
 * @rules Shows the message it receives. A 403 (`kind="forbidden"`) shows the access-denied state.
 * @uses EmptyState, Button, Spinner
 * @used-by DataTable, feature pages
 */
import { CircleAlertIcon, RotateCcwIcon, ShieldXIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { sharedLabels } from "@/shared/labels"
import type { ApiErrorKind } from "@/shared/lib/api/api-error"

type ErrorStateProps = {
  /** "forbidden" shows the 403 screen (no retry). */
  kind?: ApiErrorKind
  title?: string
  description?: string
  onRetry?: () => void
  isRetrying?: boolean
  bordered?: boolean
  className?: string
}

export function ErrorState({
  kind,
  title = sharedLabels.states.errorTitle,
  description = sharedLabels.states.errorDescription,
  onRetry,
  isRetrying = false,
  bordered,
  className,
}: ErrorStateProps) {
  if (kind === "forbidden") {
    return (
      <EmptyState
        icon={ShieldXIcon}
        title={sharedLabels.states.forbiddenTitle}
        description={sharedLabels.states.forbiddenDescription}
        bordered={bordered}
        className={className}
      />
    )
  }
  return (
    <EmptyState
      icon={CircleAlertIcon}
      title={title}
      description={description}
      bordered={bordered}
      className={className}
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? <Spinner /> : <RotateCcwIcon />}
            {sharedLabels.states.retry}
          </Button>
        )
      }
    />
  )
}
