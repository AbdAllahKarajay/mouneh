/**
 * @component LoadingState
 * @feature shared
 * @purpose Centered spinner with an accessible Arabic loading message.
 * @props label (optional, defaults to sharedLabels), className.
 * @uses Spinner
 * @used-by DataTable, feature pages
 */
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import { sharedLabels } from "@/shared/labels"

export function LoadingState({
  label = sharedLabels.states.loading,
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-h-40 flex-col items-center justify-center gap-3 text-sm text-muted-foreground",
        className
      )}
    >
      <Spinner className="size-6" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
