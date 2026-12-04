/**
 * @component CheckoutSummary
 * @feature checkout
 * @purpose «ملخص الطلب»: grandma, items, subtotal, fee, optional rows (slot, wrapping, payment) and the total.
 * @rules - Server preview wins for prices; before it, cart prices and the fee of the chosen zone/country are shown.
 *        - The grandma card shows the picture of the cart's grandma (GET /grandmas/{id}); a sand circle while it loads,
 *          the grandma icon when she has none.
 *        - A new total (fee, server prices) glows once on its box and the number ticks in (useBump); not on first paint.
 * @data GET /grandmas/{id} (image_url)
 * @uses SummaryCard
 * @used-by CheckoutFlow
 * @spec concept §5 · Figma «إتمام الطلب»
 */
import "@/shared/styles/motion.css"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { useBump } from "@/shared/lib/useBump"
import type { CartItem } from "@/shared/cart"
import { formatMoney } from "@/shared/lib/format"
import type { OrderPreview } from "@/shared/types/api"
import { SummaryCard } from "@/shared/ui/SummaryCard"
import { useGrandmaImage } from "../hooks/queries"
import { CHECKOUT_LABELS } from "../labels"

const L = CHECKOUT_LABELS.summary

type CheckoutSummaryProps = {
  items: CartItem[]
  preview: OrderPreview | null
  fee: { place?: string; amount: number | null }
  extraRows: { label: string; value: string }[]
}

export function CheckoutSummary({ items, preview, fee, extraRows }: CheckoutSummaryProps) {
  const priceOf = (item: CartItem) =>
    preview?.items.find((i) => String(i.product_id) === item.productId)?.line_total ?? item.unitPrice * item.quantity
  const subtotal = preview?.subtotal ?? items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
  const feeAmount = preview?.fee_amount ?? fee.amount
  const total = preview?.total_amount ?? subtotal + (feeAmount ?? 0)
  const grandmaImage = useGrandmaImage(items[0].grandma.id)
  const totalBump = useBump(total)

  return (
    <SummaryCard title={L.title} className="shadow-[0_8px_24px_rgb(43_26_20/0.08)]">
      <div className="px-[18px] pt-[34px] pb-[18px]">
        <div className="flex min-h-[82px] items-center gap-3.5 rounded-[14px] bg-brand-sand p-3">
          {grandmaImage.isPending ? (
            <span aria-hidden="true" className="size-14 shrink-0 rounded-full border-2 border-brand-cream bg-brand-cream/60" />
          ) : (
            <img
              src={grandmaImage.data || ASSETS.grandmaIcon}
              alt=""
              className="size-14 shrink-0 rounded-full border-2 border-brand-cream bg-brand-cream object-cover"
            />
          )}
          <div className="min-w-0">
            <p className="text-lg leading-tight font-light text-brand-burgundy">{L.fromKitchen(items[0].grandma.name)}</p>
            <p className="mt-1.5 text-xs leading-none font-light text-brand-olive">{L.tagline}</p>
          </div>
        </div>

        <ul className="mt-1">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-3 border-b border-brand-sand py-4">
              <img
                src={item.imageUrl ?? ASSETS.grandmaIcon}
                alt=""
                className="size-16 shrink-0 rounded-[10px] bg-brand-sand object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-base leading-tight font-light">{item.name}</p>
                <span className="mt-2 inline-block rounded-[6px] bg-brand-olive/15 px-2 py-1 text-xs leading-none font-light text-brand-olive">
                  × {item.quantity}
                </span>
              </div>
              <span className="text-base leading-none font-bold whitespace-nowrap text-brand-burgundy">
                {formatMoney(priceOf(item))}
              </span>
            </li>
          ))}
        </ul>

        <dl className="flex flex-col gap-4 pt-6 pb-4 text-base leading-none">
          <Row label={L.subtotal} value={formatMoney(subtotal)} />
          <Row label={L.fee(fee.place)} value={feeAmount === null ? L.feePending : formatMoney(feeAmount)} />
          {extraRows.map((row) => (
            <Row key={row.label} {...row} />
          ))}
        </dl>

        <p className="relative flex min-h-14 items-center justify-between gap-3 rounded-[14px] bg-brand-sand px-4">
          {totalBump > 0 && <span key={totalBump} aria-hidden="true" className="m-flash pointer-events-none absolute inset-0 rounded-[14px]" />}
          <span className="text-base leading-none font-light text-brand-burgundy">{L.total}</span>
          <span aria-live="polite" className="text-xl leading-none font-bold whitespace-nowrap text-brand-burgundy">
            <span key={totalBump} className={cn(totalBump > 0 && "m-tick-up")}>{formatMoney(total)}</span>
          </span>
        </p>
      </div>
    </SummaryCard>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="leading-snug font-light text-(--b-text-subtle)">{label}</dt>
      <dd className="leading-snug font-light text-brand-ink">{value}</dd>
    </div>
  )
}
