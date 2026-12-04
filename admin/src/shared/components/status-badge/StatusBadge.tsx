/**
 * @component StatusBadge
 * @feature shared
 * @purpose Unified badge for displaying any status with a consistent look.
 * @props label: Arabic text; tone: visual tone.
 * @rules Pops once when its label changes (an action or a refresh moved the status), never on first show.
 *        Display only. Does not know any domain statuses and never decides transitions.
 *        Each feature maps its own statuses to { label, tone } (e.g. features/orders).
 * @uses Badge, theme tokens (success / warning / info / destructive)
 * @used-by DataTable cells, feature pages
 */
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useBump } from "@/shared/hooks/useBump"

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger"

const toneClasses: Record<StatusTone, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  info: "bg-info/12 text-info",
  success: "bg-success/12 text-success",
  warning: "bg-warning/20 text-warning-foreground",
  danger: "bg-destructive/10 text-destructive",
}

const dotClasses: Record<StatusTone, string> = {
  neutral: "bg-muted-foreground",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
}

export function StatusBadge({
  label,
  tone = "neutral",
  className,
}: {
  label: string
  tone?: StatusTone
  className?: string
}) {
  const changed = useBump(label)
  return (
    <Badge
      key={changed}
      variant="outline"
      data-tone={tone}
      className={cn("gap-1.5 border-transparent font-medium transition-colors duration-300", changed > 0 && "m-pop", toneClasses[tone], className)}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", dotClasses[tone])} />
      {label}
    </Badge>
  )
}
