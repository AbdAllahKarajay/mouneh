/**
 * @component PulseStrip
 * @feature dashboard-home
 * @purpose The five platform numbers of GET /dashboard (stats) as five equal cards: label and icon on top,
 *          the number large at the bottom, an optional short hint (e.g. «مع المستحقة اليوم»).
 * @props items: label, value, icon, href (filtered list, when the admin may open it), alert (draw attention).
 * @rules A number links to its filtered list when allowed. `alert` (e.g. unavailable products > 0) turns the icon
 *        tile and number to the website notice colors. Values fade in again when they change (m-fade).
 *        2 → 3 → 5 columns; the last card spans the gap when a row is not full.
 * @used-by DashboardHomePage
 */
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { cn } from "@/lib/utils"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"

export type PulseItem = {
  label: string
  value: number | null
  icon: LucideIcon
  href?: string
  alert?: boolean
  hint?: string
}

const numberFormatter = new Intl.NumberFormat("ar-u-nu-latn")

export function PulseStrip({ items }: { items: PulseItem[] }) {
  return (
    <section aria-label={L.pulse.title} className="m-stagger grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5 xl:gap-4">
      {items.map(({ label, value, icon: Icon, href, alert, hint }, index) => {
        const body = (
          <>
            <span className="flex items-start justify-between gap-2">
              <span className="text-sm leading-snug text-[var(--brand-text-soft)]">{label}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-xl",
                  alert ? "bg-[var(--brand-notice)] text-[var(--brand-notice-text)]" : "bg-[var(--brand-cream)] text-primary"
                )}
              >
                <Icon className="size-[18px]" />
              </span>
            </span>
            <span className="mt-auto flex items-end justify-between gap-2 pt-3">
              <span
                key={value ?? "none"}
                className={cn(
                  "m-fade text-[32px] leading-none font-bold tabular-nums",
                  alert ? "text-[var(--brand-notice-text)]" : "text-[var(--brand-dark-brown)]"
                )}
              >
                {value === null ? "—" : numberFormatter.format(value)}
              </span>
              {hint && <span className="text-xs font-light text-muted-foreground">{hint}</span>}
            </span>
          </>
        )
        const box = cn(
          "flex min-h-[120px] flex-col rounded-2xl border p-4",
          alert ? "border-warning/50 bg-[var(--brand-notice)]/40" : "border-[var(--brand-stroke)] bg-card",
          // Five cards on three columns: the last one spans so the grid has no hole.
          index === items.length - 1 && items.length % 3 === 2 && "md:max-xl:col-span-2",
          index === items.length - 1 && items.length % 2 === 1 && "max-md:col-span-2"
        )
        return href ? (
          <Link
            key={label}
            to={href}
            className={cn(
              box,
              "m-lift outline-none active:scale-[0.98] hover:border-primary/40 hover:shadow-[0_8px_24px_-16px_rgba(43,26,20,0.45)] focus-visible:ring-2 focus-visible:ring-ring"
            )}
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
