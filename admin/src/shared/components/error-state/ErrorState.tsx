/**
 * @component ErrorState
 * @feature shared
 * @purpose Error message with an optional retry action.
 * @props title, description (Arabic defaults), onRetry, isRetrying, bordered.
 * @rules Shows the message it receives; does not inspect or classify API errors.
 * @uses EmptyState, Button, Spinner
 * @used-by DataTable, feature pages
 */
import { CircleAlertIcon, RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { sharedLabels } from "@/shared/labels"

type ErrorStateProps = {
  title?: string
  description?: string
  onRetry?: () => void
  isRetrying?: boolean
  bordered?: boolean
  className?: string
}

export function ErrorState({
  title = sharedLabels.states.errorTitle,
  description = sharedLabels.states.errorDescription,
  onRetry,
  isRetrying = false,
  bordered,
  className,
}: ErrorStateProps) {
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
