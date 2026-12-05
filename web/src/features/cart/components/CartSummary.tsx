/**
 * @component CartSummary, ScheduledBadge
 * @feature cart
 * @purpose «ملخص السلة»: current order type, subtotal, total and the checkout link.
 * @rules A scheduled cart shows one pill «شراء مجدول» with the cart icon (Figma «السلة (شراء مجدول)»), in the colors of
 *        ScheduledBadge (the delivery-date card's «مجدول»), instead of «شراء عادي» + a second badge.
 *        The total equals the subtotal here: fees are only known at checkout. Guests are sent to login by the /checkout guard.
 *        Motion: both amounts roll to a new value (useTick).
 * @uses SummaryCard
 * @used-by CartPage
 * @spec concept.md §5 · Figma «السلة»
 */
import "@/shared/styles/motion.css"
import { Globe, ShoppingCart, Star } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { formatMoney } from "@/shared/lib/format"
import { useTick } from "@/shared/lib/useBump"
import type { OrderType } from "@/shared/types/api"
import { SummaryCard } from "@/shared/ui/SummaryCard"
import { CART_LABELS as L, ORDER_TYPE_LABELS } from "../labels"

const ICONS = { regular: ShoppingCart, shipping: Globe, event: Star } as const

type CartSummaryProps = { orderType: OrderType; scheduled: boolean; subtotal: number; blocked: boolean }

export function CartSummary({ orderType, scheduled, subtotal, blocked }: CartSummaryProps) {
  const Icon = ICONS[orderType]
  const tick = useTick(subtotal)
  return (
    <SummaryCard title={L.summary}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-[22px]">
        <span className="text-lg leading-none font-normal">{L.orderType}</span>
        <span
          className={cn(
            "flex h-[30px] items-center gap-2 rounded-full px-3 text-sm leading-none font-light",
            scheduled ? "bg-(--b-notice) text-(--b-notice-text)" : "bg-brand-olive/15 text-brand-olive",
          )}
        >
          <Icon className="size-5 text-brand-burgundy" aria-hidden="true" />
          {scheduled ? L.scheduledPurchase : ORDER_TYPE_LABELS[orderType]}
        </span>
      </div>
      <div className="relative mx-[18px] border-t-2 border-dashed border-(--b-stroke)">
        <span className="absolute -start-[27px] -top-[10px] size-[18px] rounded-full bg-(--b-surface)" />
        <span className="absolute -end-[27px] -top-[10px] size-[18px] rounded-full bg-(--b-surface)" />
      </div>
      <dl className="flex flex-col gap-7 px-[22px] pt-8">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-lg leading-none font-normal">{L.subtotal}</dt>
          <dd className="text-lg leading-none font-normal whitespace-nowrap">
            <span key={tick.key} className={tick.className}>{formatMoney(subtotal)}</span>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-lg leading-none font-normal">{L.total}</dt>
          <dd className="text-[28px] leading-none font-bold whitespace-nowrap text-brand-burgundy">
            <span key={tick.key} className={tick.className}>{formatMoney(subtotal)}</span>
          </dd>
        </div>
      </dl>
      <div className="px-[22px] pt-5 pb-[22px]">
        {blocked && <p className="mb-3 text-center text-sm leading-snug font-light text-brand-burgundy">{L.fixStock}</p>}
        <Link
          to="/checkout"
          aria-disabled={blocked || undefined}
          onClick={(event) => blocked && event.preventDefault()}
          className="grid h-14 w-full place-items-center rounded-[10px] bg-brand-burgundy text-base leading-none font-light text-(--b-on-primary) transition-opacity outline-none hover:opacity-90 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {L.checkout}
        </Link>
      </div>
    </SummaryCard>
  )
}

export function ScheduledBadge() {
  return (
    <span className="flex h-[30px] items-center rounded-full bg-(--b-notice) px-3.5 text-sm leading-none font-light text-(--b-notice-text)">
      {L.scheduled}
    </span>
  )
}
