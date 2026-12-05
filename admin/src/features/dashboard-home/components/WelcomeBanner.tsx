/**
 * @component WelcomeBanner
 * @feature dashboard-home
 * @purpose Opening band of the home page: greeting with the admin's first name, today's date, one sentence
 *          about what is waiting (real counts from GET /dashboard), and shortcuts the admin may open.
 * @props name, pending (orders waiting for review), today (deliveries due today), shortcuts.
 * @rules Website look: sand band (radius 22) with the grandma mark, burgundy title. Shortcuts are links to pages
 *        that exist and that the admin can open; nothing new is invented.
 * @used-by DashboardHomePage
 */
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import grandmaIcon from "@/assets/grandma-icon.png"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"

const todayFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", { weekday: "long", day: "numeric", month: "long" })

export type Shortcut = { label: string; to: string; icon: LucideIcon; primary?: boolean }

export function WelcomeBanner({
  name,
  pending,
  today,
  shortcuts,
}: {
  name: string
  pending: number | null
  today: number | null
  shortcuts: Shortcut[]
}) {
  const now = new Date()
  const firstName = name.trim().split(/\s+/)[0] || name
  const greeting = now.getHours() < 12 ? L.welcome.morning(firstName) : L.welcome.evening(firstName)

  return (
    <section className="relative overflow-hidden rounded-[22px] border border-[var(--brand-stroke)] bg-[linear-gradient(110deg,var(--brand-cream),var(--brand-ivory)_65%)] p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <img
          src={grandmaIcon}
          alt=""
          className="size-16 shrink-0 rounded-full border border-[var(--brand-stroke)] bg-[var(--brand-paper)] object-contain p-1.5 sm:size-20"
        />
        <div className="min-w-0 flex-1 basis-64">
          <p className="text-sm font-light text-muted-foreground">{todayFormatter.format(now)}</p>
          <h1 className="mt-1 text-2xl leading-tight font-bold text-primary sm:text-[28px]">{greeting}</h1>
          {pending !== null && today !== null && (
            <p className="mt-2 text-base text-[var(--brand-text-soft)]">{L.welcome.summary(pending, today)}</p>
          )}
        </div>
        {shortcuts.length > 0 && (
          <nav aria-label={L.welcome.quick} className="flex flex-wrap gap-2">
            {shortcuts.map(({ label, to, icon: Icon, primary }) => (
              <Link
                key={to}
                to={to}
                className={
                  primary
                    ? "m-press inline-flex min-h-10 items-center gap-2 rounded-[12px] bg-primary px-4 text-sm text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
                    : "m-press inline-flex min-h-10 items-center gap-2 rounded-[12px] border border-[var(--brand-stroke)] bg-[var(--brand-paper)] px-4 text-sm text-primary outline-none hover:bg-[var(--brand-cream)] focus-visible:ring-2 focus-visible:ring-ring"
                }
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  )
}
