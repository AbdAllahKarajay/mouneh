/**
 * @component PulseStrip
 * @feature dashboard-home
 * @purpose The five platform numbers of GET /dashboard (stats) in one sand band, like the website's
 *          FeaturesStrip: an icon in a paper tile, the number bold, the label light.
 * @props items: label, value, icon, href (filtered list, when the admin may open it), alert (draw attention).
 * @rules A number links to its filtered list when allowed. `alert` (e.g. unavailable products > 0) turns the icon
 *        tile and number to the website notice colors. Values fade in again when they change (m-fade).
 *        2 → 3 → 5 columns.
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
    <section
      aria-label={L.pulse.title}
      className="m-stagger grid grid-cols-2 gap-1 rounded-[22px] bg-[var(--brand-cream)] p-2 sm:gap-2 sm:p-4 lg:grid-cols-3 xl:grid-cols-5"
    >
      {items.map(({ label, value, icon: Icon, href, alert }) => {
        const body = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "grid size-12 shrink-0 place-items-center rounded-lg border",
                alert
                  ? "border-warning/60 bg-[var(--brand-notice)] text-[var(--brand-notice-text)]"
                  : "border-[var(--brand-stroke)] bg-[var(--brand-paper)] text-primary"
              )}
            >
              <Icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span
                key={value ?? "none"}
                className={cn(
                  "m-fade block text-[26px] leading-none font-bold tabular-nums",
                  alert ? "text-[var(--brand-notice-text)]" : "text-[var(--brand-dark-brown)]"
                )}
              >
                {value === null ? "—" : numberFormatter.format(value)}
              </span>
              <span className="mt-1.5 block text-sm leading-snug font-light text-[var(--brand-text-soft)]">{label}</span>
            </span>
          </>
        )
        const box = "flex items-center gap-2.5 rounded-[16px] p-2.5 max-[359px]:flex-col max-[359px]:items-start sm:gap-3 sm:p-3"
        return href ? (
          <Link
            key={label}
            to={href}
            className={cn(
              box,
              "m-press outline-none transition-colors hover:bg-[var(--brand-paper)]/70 focus-visible:ring-2 focus-visible:ring-ring"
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
