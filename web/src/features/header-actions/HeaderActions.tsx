/**
 * @component HeaderActions
 * @feature header-actions
 * @purpose Contract #3: header buttons — profile, notifications (unread count), cart (line count), in Figma order.
 * @rules The icon of the current page is burgundy (Figma). /account* and /notifications are guarded: a guest goes to login first.
 *        Also mounts what every page needs: CartFeedback, the session cache guard and (dev only) the query devtools.
 * @data useCart().cartCount, useUnreadCount
 * @used-by layouts/Navbar (A)
 * @spec Figma header · concept §3.9-هـ
 */
import { lazy, Suspense } from "react"
import { Bell, ShoppingCart, User, type LucideIcon } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useSessionCache } from "@/shared/auth/useSessionCache"
import { useCart } from "@/shared/cart"
import { CartFeedback } from "@/shared/cart/CartFeedback"
import { useUnreadCount } from "@/shared/notifications/notifications"

const Devtools = import.meta.env.DEV
  ? lazy(() => import("@tanstack/react-query-devtools").then((m) => ({ default: m.ReactQueryDevtools })))
  : null

export function HeaderActions() {
  useSessionCache()
  const { cartCount } = useCart()
  const unread = useUnreadCount()
  const { pathname } = useLocation()
  const onNotifications = pathname === "/notifications"
  return (
    <div className="flex items-center gap-2">
      <Action to="/account" label="حسابي" icon={User} active={pathname.startsWith("/account")} />
      <Action to="/notifications" label="الإشعارات" icon={Bell} count={unread} active={onNotifications} />
      <Action to="/cart" label="سلة التسوق" icon={ShoppingCart} count={cartCount} active={pathname === "/cart"} />
      <CartFeedback />
      {Devtools && (
        <Suspense>
          <Devtools buttonPosition="bottom-left" />
        </Suspense>
      )}
    </div>
  )
}

type ActionProps = { to: string; label: string; icon: LucideIcon; count?: number; active: boolean }

function Action({ to, label, icon: Icon, count = 0, active }: ActionProps) {
  return (
    <Link
      to={to}
      aria-label={count ? `${label} (${count})` : label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative grid size-9 place-items-center rounded-lg bg-brand-sand transition-colors outline-none hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange sm:size-10 xl:size-[50px]",
        active ? "text-brand-burgundy" : "text-brand-ink",
      )}
    >
      <Icon className="size-[22px]" aria-hidden="true" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-burgundy px-1 text-xs leading-none text-brand-cream"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  )
}
