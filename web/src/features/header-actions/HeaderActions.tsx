/**
 * @component HeaderActions
 * @feature header-actions
 * @purpose Contract #3: header buttons — profile, notifications (unread count), cart (line count), in Figma order.
 * @rules The icon of the current page is burgundy (Figma). /account* is guarded: a guest goes to login first.
 * @data useCart().cartCount, useUnreadCount
 * @used-by layouts/Navbar (A)
 * @spec Figma header · concept §3.9-هـ
 */
import { Bell, ShoppingCart, User, type LucideIcon } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useCart } from "@/shared/cart"
import { useUnreadCount } from "@/shared/notifications/notifications"

export function HeaderActions() {
  const { cartCount } = useCart()
  const unread = useUnreadCount()
  const { pathname } = useLocation()
  const onNotifications = pathname === "/account/notifications"
  return (
    <div className="flex items-center gap-2">
      <Action to="/account" label="حسابي" icon={User} active={pathname.startsWith("/account") && !onNotifications} />
      <Action to="/account/notifications" label="الإشعارات" icon={Bell} count={unread} active={onNotifications} />
      <Action to="/cart" label="سلة التسوق" icon={ShoppingCart} count={cartCount} active={pathname === "/cart"} />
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
        "relative grid size-10 place-items-center rounded-[5px] bg-brand-sand transition-colors outline-none hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange xl:size-[50px]",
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
