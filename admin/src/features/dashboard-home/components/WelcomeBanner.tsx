/**
 * @component WelcomeBanner
 * @feature dashboard-home
 * @purpose Opening band of the home page: today's date, greeting with the admin's first name, one sentence about
 *          what is waiting (real counts from GET /dashboard), the main shortcuts, and the dashboard illustration.
 * @props name, pending (orders waiting for review), today (deliveries due today), shortcuts.
 * @rules Same treatment as the website's international-shipping hero (web ShippingPage): soft sand band
 *        (--brand-sand-soft, radius 16), burgundy bold title, light ink text, a row of colored pills (orange,
 *        olive, burgundy with cream text) and the illustration (assets/brand/dashboard-hero.svg) on the other
 *        side, up to 420px. Pills are the first three shortcuts; the rest are light text links. Only pages that
 *        exist and the admin can open. The illustration goes under the text below lg.
 * @used-by DashboardHomePage
 */
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import illustration from "@/assets/brand/dashboard-hero.svg"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import { cn } from "@/lib/utils"

const todayFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", { weekday: "long", day: "numeric", month: "long" })

export type Shortcut = { label: string; to: string; icon: LucideIcon; tone?: "orange" | "olive" | "burgundy" }

const toneClasses = {
  orange: "bg-[var(--brand-orange)] text-[var(--brand-dark-brown)]",
  olive: "bg-[var(--brand-olive)] text-[var(--brand-ivory)]",
  burgundy: "bg-primary text-primary-foreground",
} as const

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
  const pills = shortcuts.filter((s) => s.tone).slice(0, 3)
  const links = shortcuts.filter((s) => !pills.includes(s))

  return (
    <section
      aria-labelledby="home-greeting"
      className="grid items-center gap-6 overflow-hidden rounded-2xl bg-[var(--brand-sand-soft)] p-5 sm:p-8 lg:min-h-[280px] lg:grid-cols-[minmax(0,620fr)_minmax(0,420fr)] xl:px-12"
    >
      <div className="min-w-0">
        <p className="text-sm font-light text-[var(--brand-text-subtle)]">{todayFormatter.format(now)}</p>
        <h1 id="home-greeting" className="mt-2 text-[28px] leading-tight font-bold text-primary sm:text-4xl">
          {greeting}
        </h1>
        {pending !== null && today !== null && (
          <p className="mt-4 text-lg leading-snug font-light text-[var(--brand-dark-brown)] sm:text-xl">
            {L.welcome.summary(pending, today)}
          </p>
        )}
        {shortcuts.length > 0 && (
          <nav aria-label={L.welcome.quick} className="mt-5 flex flex-col gap-3">
            {pills.length > 0 && (
              <ul className="flex flex-wrap gap-2.5">
                {pills.map(({ label, to, icon: Icon, tone }) => (
                  <li key={to} className="max-sm:w-full">
                    <Link
                      to={to}
                      className={cn(
                        "m-press flex min-h-11 items-center justify-center gap-2.5 rounded-2xl px-4 text-base leading-tight outline-none transition-[filter] hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring",
                        toneClasses[tone ?? "burgundy"]
                      )}
                    >
                      <Icon aria-hidden="true" className="size-5 shrink-0" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {links.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {links.map(({ label, to }) => (
                  <Link
                    key={to}
                    to={to}
                    className="rounded-md text-base font-light text-[var(--brand-text-soft)] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            )}
          </nav>
        )}
      </div>
      <img
        src={illustration}
        alt=""
        width={236}
        height={199}
        className="m-fade mx-auto w-full max-w-[300px] object-contain lg:max-w-[420px]"
      />
    </section>
  )
}
