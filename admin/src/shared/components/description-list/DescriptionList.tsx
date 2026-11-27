/**
 * @component DescriptionList
 * @feature shared
 * @purpose Label / value rows for detail pages (responsive: stacked on mobile, two columns up).
 * @props items: [{ label, value, hidden? }], columns: 1 | 2.
 * @rules Presentational only. Empty values should be passed already formatted (e.g. "—").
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
  return (
    <dl className={cn("grid gap-x-6 gap-y-3 text-sm", columns === 2 && "sm:grid-cols-2", className)}>
      {items
        .filter((item) => !item.hidden)
        .map((item) => (
          <div key={item.label} className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">{item.label}</dt>
            <dd className="font-medium break-words">{item.value}</dd>
          </div>
        ))}
    </dl>
  )
}
