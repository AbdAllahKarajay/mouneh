/**
 * @component DescriptionList
 * @feature shared
 * @purpose Label / value rows for detail pages (responsive: stacked on mobile, two columns up).
 * @props items: [{ label, value, hidden? }], columns: 1 | 2.
 * @rules Presentational only. Empty values should be passed already formatted (e.g. "—").
 * @look One column: label / value rows split by a soft dashed line (website receipt look).
 *       Two columns: stacked label over value in a grid.
 * @used-by OrderDetailsPage, other detail pages
 */
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export type DescriptionItem = {
  label: string
  value: ReactNode
  hidden?: boolean
}

export function DescriptionList({
  items,
  columns = 1,
  className,
}: {
  items: readonly DescriptionItem[]
  columns?: 1 | 2
  className?: string
}) {
  const visible = items.filter((item) => !item.hidden)
  if (columns === 1) {
    return (
      <dl className={cn("flex flex-col text-sm", className)}>
        {visible.map((item) => (
          <div
            key={item.label}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-dashed border-[var(--brand-stroke)] py-2.5 first:pt-0 last:border-b-0 last:pb-0"
          >
            <dt className="text-muted-foreground">{item.label}</dt>
            <dd className="min-w-0 font-bold break-words text-end">{item.value}</dd>
          </div>
        ))}
      </dl>
    )
  }
  return (
    <dl className={cn("grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2", className)}>
      {visible.map((item) => (
        <div key={item.label} className="flex flex-col gap-1">
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="font-bold break-words">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
