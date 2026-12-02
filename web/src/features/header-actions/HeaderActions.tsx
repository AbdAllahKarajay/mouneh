/**
 * @component HeaderActions
 * @feature header-actions
 * @purpose Contract #3: three simple header buttons — profile, notifications, cart (Figma order).
 * @rules Navigation only (requested 2026-12-03). The cart shows its count (cartCount); unread notifications and the account
 *        menu come with WB-07. /account* is guarded: a guest goes to login first.
 * @data useCart().cartCount
 * @used-by layouts/Navbar (A)
 * @spec Figma header
 */
import { Bell, ShoppingCart, User } from "lucide-react"
import { Link } from "react-router-dom"
import { useCart } from "@/shared/cart"

const button =
  "relative grid size-10 place-items-center rounded-[5px] bg-brand-sand text-brand-ink transition-colors outline-none hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange xl:size-[50px]"

export function HeaderActions() {
  const { cartCount } = useCart()
  return (
    <div className="flex items-center gap-2">
      <Link to="/account" aria-label="حسابي" className={button}>
        <User className="size-[22px]" aria-hidden="true" />
      </Link>
      <Link to="/account/notifications" aria-label="الإشعارات" className={button}>
        <Bell className="size-[22px]" aria-hidden="true" />
      </Link>
      <Link to="/cart" aria-label={cartCount ? `سلة التسوق (${cartCount})` : "سلة التسوق"} className={button}>
        <ShoppingCart className="size-[22px]" aria-hidden="true" />
        {cartCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-burgundy px-1 text-xs leading-none text-brand-cream"
          >
            {cartCount}
          </span>
        )}
      </Link>
    </div>
  )
}
