/**
 * @component WelcomeBanner
 * @feature dashboard-home
 * @purpose Opening band of the home page: greeting with the admin's first name, today's date, one sentence
 *          about what is waiting (real counts from GET /dashboard), and shortcuts the admin may open.
 * @props name, pending (orders waiting for review), today (deliveries due today), shortcuts.
 * @rules Website look, same as the website account header (web AccountLayout): the grandma in a sand circle,
 *        bold burgundy greeting, light subtitle, and the Damascus watercolor (account-banner) fading in at
 *        the end. The first two shortcuts are the website's buttons (burgundy / burgundy outline); the rest
 *        are light text links like the website's «عرض الكل». Only pages that exist and the admin can open.
 * @used-by DashboardHomePage
 */
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import grandmaIcon from "@/assets/grandma-icon.png"
import banner from "@/assets/brand/account-banner.webp"
import { dashboardHomeLabels as L } from "@/features/dashboard-home/labels"
import { cn } from "@/lib/utils"

const todayFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", { weekday: "long", day: "numeric", month: "long" })

export type Shortcut = { label: string; to: string; icon: LucideIcon; primary?: boolean }

const buttonBase =
  "m-press inline-flex min-h-11 items-center gap-2 rounded-[12px] px-5 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"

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
  const buttons = shortcuts.slice(0, 2)
  const links = shortcuts.slice(2)

  return (
    <section className="relative overflow-hidden rounded-[22px] border border-[var(--brand-stroke)] bg-[var(--brand-paper)]">
      <img
        src={banner}
        alt=""
        width={1095}
        height={307}
        className="pointer-events-none absolute inset-y-0 end-0 hidden h-full w-[62%] max-w-[640px] object-cover object-left opacity-90 md:block"
      />
      <div className="relative flex flex-wrap items-center gap-x-6 gap-y-5 p-5 sm:p-7 md:max-w-[68%]">
        <span className="grid size-20 shrink-0 place-items-center rounded-full bg-[var(--brand-cream)] lg:size-[108px]">
          <img src={grandmaIcon} alt="" className="w-16 object-contain lg:w-20" />
        </span>
        <div className="min-w-0 flex-1 basis-64">
          <p className="text-sm font-light text-[var(--brand-text-subtle)]">{todayFormatter.format(now)}</p>
          <h1 className="mt-1 text-2xl leading-tight font-bold text-primary lg:text-[28px]">{greeting}</h1>
          {pending !== null && today !== null && (
            <p className="mt-2 text-lg leading-snug font-light text-[var(--brand-text-soft)]">
              {L.welcome.summary(pending, today)}
            </p>
          )}
        </div>
        {shortcuts.length > 0 && (
          <nav aria-label={L.welcome.quick} className="flex w-full flex-wrap items-center gap-x-3 gap-y-2">
            {buttons.map(({ label, to, icon: Icon, primary }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  buttonBase,
                  primary
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border border-primary bg-[var(--brand-paper)] text-primary hover:bg-[var(--brand-cream)]"
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
            {links.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="rounded-md px-2 py-1 text-base font-light text-[var(--brand-text-soft)] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  )
}
