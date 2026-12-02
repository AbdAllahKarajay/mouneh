/**
 * @component AccountLayout
 * @feature account
 * @purpose Shell of every /account page: side menu, welcome banner and the page outlet.
 * @rules «الإشعارات» is added to the Figma menu because concept §3.9-هـ puts notifications inside the account (ط3).
 *        «اشتراكاتي» belongs to Part A (placeholder route). Logout ends the session and goes home.
 *        Below lg the menu is one horizontally scrolling row (no mobile design).
 * @data useAuth
 * @used-by router (/account)
 * @spec concept §3.9 · Figma «الحساب الشخصي» (Aside - قائمة الحساب)
 */
import "@/shared/styles/b-tokens.css"
import { useEffect, useRef } from "react"
import { Bell, ChevronLeft, LogOut, MapPin, Package, ShoppingBag, User, type LucideIcon } from "lucide-react"
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { cn } from "@/lib/utils"
import { useAuth } from "@/shared/auth"
import { ACCOUNT_LABELS as L } from "../labels"

const LINKS: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: "/account", label: L.profile, icon: User, end: true },
  { to: "/account/addresses", label: L.addresses, icon: MapPin },
  { to: "/account/orders", label: L.orders, icon: ShoppingBag },
  { to: "/account/subscriptions", label: L.subscriptions, icon: Package },
  { to: "/account/notifications", label: L.notifications, icon: Bell },
]

const item =
  "flex h-11 w-full items-center gap-2.5 px-3 whitespace-nowrap lg:h-[53px] lg:gap-4 text-lg leading-none font-light outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-orange"

export function AccountLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const menu = useRef<HTMLUListElement>(null)

  // Phones: keep the current item visible in the scrolling row.
  useEffect(() => {
    menu.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "center" })
  }, [pathname])

  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) pb-14">
      <Container className="grid max-w-[1384px] grid-cols-[minmax(0,1fr)] items-start gap-x-[27px] gap-y-6 pt-6 lg:grid-cols-[245px_minmax(0,1fr)] lg:pt-12">
        <aside className="rounded-[22px] border border-(--b-stroke) bg-brand-cream p-2 lg:p-3 lg:py-6">
          <nav aria-label={L.nav}>
            <ul ref={menu} className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:block">
              {LINKS.map(({ to, label, icon: Icon, end }) => (
                <li key={to} className="shrink-0 border-(--b-stroke) lg:border-b">
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cn(item, isActive ? "rounded-[6px] bg-brand-burgundy text-brand-cream" : "text-brand-ink hover:bg-brand-sand/50")
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={cn("size-6 shrink-0", !isActive && "text-brand-burgundy")} strokeWidth={1.6} aria-hidden="true" />
                        <span className="flex-1">{label}</span>
                        {isActive && <ChevronLeft className="hidden size-5 lg:block" aria-hidden="true" />}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
              <li className="shrink-0 border-(--b-stroke) lg:border-b">
                <button
                  type="button"
                  onClick={() => void logout().then(() => navigate("/", { replace: true }))}
                  className={cn(item, "text-brand-burgundy hover:bg-brand-sand/50")}
                >
                  <LogOut className="size-6 shrink-0" strokeWidth={1.6} aria-hidden="true" />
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
          <div className="mt-5">
            <Outlet />
          </div>
        </div>
      </Container>
    </div>
  )
}
