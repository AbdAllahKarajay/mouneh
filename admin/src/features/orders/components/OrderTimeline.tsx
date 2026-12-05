/**
 * @component OrderTimeline
 * @feature orders
 * @purpose Vertical status history of an order (replaces the timeline table): a dot per change,
 *          the status badge, when, by whom (admin / system) and the note.
 * @props entries: OrderTimelineEntry[] from the Backend (shown in the order received).
 * @rules The newest change (latest changed_at) gets the filled burgundy dot. Display only.
 * @uses OrderStatusBadge
 * @used-by OrderDetailsPage
 */
import { ordersLabels } from "@/features/orders/labels"
import type { OrderTimelineEntry } from "@/features/orders/types/order.types"
import { cn } from "@/lib/utils"
import { formatDateTime } from "@/shared/lib/format/date"
import { OrderStatusBadge } from "@/shared/order-display/OrderStatusBadges"

const fl = ordersLabels.details.fields

export function OrderTimeline({ entries }: { entries: readonly OrderTimelineEntry[] }) {
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">{ordersLabels.details.timelineEmpty}</p>
  }
  const latestId = entries.reduce((latest, entry) => (entry.changed_at > latest.changed_at ? entry : latest)).id

  return (
    <ol className="m-stagger flex flex-col">
      {entries.map((entry, index) => {
        const isLatest = entry.id === latestId
        return (
          <li key={entry.id} className="relative flex gap-3 pb-5 last:pb-0">
            {index < entries.length - 1 && (
              <span aria-hidden="true" className="absolute inset-y-0 start-[7px] top-5 w-px bg-[var(--brand-stroke)]" />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative mt-1.5 size-[15px] shrink-0 rounded-full border-2",
                isLatest ? "border-primary bg-primary shadow-[0_0_0_4px_var(--brand-cream)]" : "border-[var(--brand-stroke)] bg-[var(--brand-paper)]"
              )}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <OrderStatusBadge status={entry.status} />
                <span className="text-sm text-muted-foreground tabular-nums">{formatDateTime(entry.changed_at)}</span>
                <span className="text-xs text-muted-foreground">
                  {fl.changedBy}: {entry.changed_by ? fl.byAdmin : fl.bySystem}
                </span>
              </div>
              {entry.note && <p className="text-sm break-words text-[var(--brand-text-soft)]">{entry.note}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
