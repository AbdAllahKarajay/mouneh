/**
 * @component PulseStrip
 * @feature dashboard-home
 * @purpose The five platform numbers of GET /dashboard (stats) in one compact strip instead of five big cards.
 * @props items: label, value, icon, href (filtered list, when the admin may open it), alert (draw attention).
 * @rules A number links to its filtered list when allowed. `alert` (e.g. unavailable products > 0) turns the tile
 *        orange, like the website notices. Values fade in again when they change (m-fade). 2 → 3 → 5 columns.
 * @used-by DashboardHomePage
 */
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { cn } from "@/lib/utils"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"

export type PulseItem = { label: string; value: number | null; icon: LucideIcon; href?: string; alert?: boolean }

const numberFormatter = new Intl.NumberFormat("ar-u-nu-latn")

export function PulseStrip({ items }: { items: PulseItem[] }) {
  return (
    <section aria-label={L.pulse.title} className="m-stagger grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {items.map(({ label, value, icon: Icon, href, alert }) => {
        const body = (
          <>
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-full",
                alert ? "bg-warning/25 text-[var(--brand-notice-text)]" : "bg-[var(--brand-cream)] text-primary"
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span key={value ?? "none"} className="m-fade block text-2xl leading-none font-bold tabular-nums">
                {value === null ? "—" : numberFormatter.format(value)}
              </span>
              <span className="mt-1.5 block text-sm leading-snug text-muted-foreground">{label}</span>
            </span>
          </>
        )
        const box = cn(
          "flex items-center gap-3 rounded-[16px] border p-3.5 sm:p-4",
          alert ? "border-warning/60 bg-[var(--brand-notice)]/60" : "border-[var(--brand-stroke)] bg-card"
        )
        return href ? (
          <Link
            key={label}
            to={href}
            className={cn(box, "m-press outline-none hover:-translate-y-0.5 hover:shadow-[0_6px_18px_-10px_rgba(43,26,20,0.35)] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0")}
          >
            {body}
          </Link>
        ) : (
          <div key={label} className={box}>
            {body}
          </div>
        )
      })}
    </section>
  )
}
