/**
 * @component AccountLayout
 * @feature account
 * @purpose Shell of every /account page: side menu, welcome banner and the page outlet.
 * @rules Menu items are exactly Figma's; notifications open from the header bell (/notifications). Logout asks for confirmation (LogoutDialog) first.
 *        Below lg (no mobile design in Figma) the menu is a tab strip: icon above the label, current page burgundy
 *        The current tab's underline grows out from its middle (m-fill-x keyframes); the page below rises in on change.
 *        with an underline, logout after a divider. Kept apart from the in-page filter bars (FilterTabs) on purpose.
 * @data useAuth
 * @used-by router (/account)
 * @spec concept §3.9 · Figma «الحساب الشخصي» (Aside - قائمة الحساب)
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import { useEffect, useRef, useState } from "react"
import { ChevronLeft, LogOut, MapPin, Package, ShoppingBag, User, type LucideIcon } from "lucide-react"
import { NavLink, Outlet, useLocation } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { cn } from "@/lib/utils"
import { useAuth } from "@/shared/auth"
import { ACCOUNT_LABELS as L } from "../labels"
import { LogoutDialog } from "./LogoutDialog"

const LINKS: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: "/account", label: L.profile, icon: User, end: true },
  { to: "/account/addresses", label: L.addresses, icon: MapPin },
  { to: "/account/orders", label: L.orders, icon: ShoppingBag },
  { to: "/account/subscriptions", label: L.subscriptions, icon: Package },
]

// lg+: the Figma sidebar (rows, active = burgundy fill).
// Below lg: page navigation, so it must not look like the filter bars inside the pages: a tab strip with the icon
// above a short label, the current page in burgundy with an underline. Scrolls sideways inside itself if it does not fit.
const item = cn(
  "relative flex w-full flex-col items-center justify-center gap-1 rounded-[10px] px-1.5 pt-2 pb-2.5 text-xs leading-tight font-light whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-orange sm:text-sm",
  "lg:h-[53px] lg:flex-row lg:justify-start lg:gap-4 lg:rounded-[6px] lg:px-3 lg:py-0 lg:text-lg lg:leading-none",
)
const idle = "text-brand-ink hover:bg-brand-sand/50"
const current = cn(
  "font-normal text-brand-burgundy after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full after:bg-brand-burgundy after:animate-[m-fill-x_var(--m-page)_var(--m-ease-out)_backwards] motion-reduce:after:animate-none",
  "lg:bg-brand-burgundy lg:font-light lg:text-brand-cream lg:after:hidden",
)
const cell = "flex min-w-fit grow basis-auto border-(--b-stroke) lg:block lg:min-w-0 lg:border-b"

export function AccountLayout() {
  const { user } = useAuth()
  const [leaving, setLeaving] = useState(false)
  const { pathname } = useLocation()
  const menu = useRef<HTMLUListElement>(null)

  // Narrow phones: keep the current tab visible when the strip scrolls.
  useEffect(() => {
    menu.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [pathname])

  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) pb-14">
      <Container className="grid max-w-[1384px] grid-cols-[minmax(0,1fr)] items-start gap-x-[27px] gap-y-6 pt-6 lg:grid-cols-[245px_minmax(0,1fr)] lg:pt-12">
        <aside className="rounded-[18px] border border-(--b-stroke) bg-brand-cream p-1.5 lg:rounded-[22px] lg:p-3 lg:py-6">
          <nav aria-label={L.nav}>
            <ul ref={menu} className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:block">
              {LINKS.map(({ to, label, icon: Icon, end }) => (
                <li key={to} className={cell}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cn(item, isActive ? current : idle)
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={cn("size-5 shrink-0 lg:size-6", !isActive && "text-brand-burgundy")} strokeWidth={1.6} aria-hidden="true" />
                        <span className="lg:flex-1">{label}</span>
                        {isActive && <ChevronLeft className="hidden size-5 lg:block" aria-hidden="true" />}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
              <li className={cn(cell, "max-lg:ms-1 max-lg:border-s max-lg:ps-1")}>
                <button
                  type="button"
                  onClick={() => setLeaving(true)}
                  className={cn(item, idle, "text-brand-burgundy")}
                >
                  <LogOut className="size-5 shrink-0 lg:size-6" strokeWidth={1.6} aria-hidden="true" />
                  {L.logout}
                </button>
              </li>
            </ul>
          </nav>
          <img
            src="/images/account-ornament.webp"
            alt=""
            className="mt-[46px] hidden w-full rounded-[10px] lg:block"
            width={436}
            height={200}
          />
        </aside>

        <div className="min-w-0">
          <header className="relative flex min-h-[110px] items-center gap-[26px] overflow-hidden lg:min-h-[155px]">
            <span className="grid size-20 shrink-0 place-items-center rounded-full bg-brand-sand text-brand-burgundy lg:size-[108px]">
              <User className="size-9" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="relative z-10 min-w-0">
              <p className="text-2xl leading-tight font-bold text-brand-burgundy">{L.hello(user?.first_name ?? "")}</p>
              <p className="mt-3 text-lg leading-none font-light text-(--b-text-subtle)">{L.welcome}</p>
            </div>
            <img
              src="/images/account-banner.webp"
              alt=""
              className="absolute end-0 top-0 hidden h-full w-[550px] object-cover object-left md:block xl:h-[155px]"
              width={1095}
              height={307}
            />
          </header>
          <div key={pathname} className="m-enter mt-5">
            <Outlet />
          </div>
        </div>
      </Container>
      <LogoutDialog open={leaving} onClose={() => setLeaving(false)} />
    </div>
  )
}
