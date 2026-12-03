import { useState } from "react"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { cn } from "@/lib/utils"
import type { Schemas } from "@/api/contract"
import { useAddToCart } from "@/shared/cart"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import {
  CHANNEL_LABELS,
  CHANNEL_ORDER,
  type ChannelAvailability,
  type OrderChannel,
} from "./detail"

const MAX_QUANTITY = 99

const ACTIONS: Record<OrderChannel, { label: string; primary: boolean }> = {
  regular: { label: "أضف إلى السلة", primary: true },
  shipping: { label: "اطلب للشحن", primary: false },
  events: { label: "اطلب للمناسبات", primary: false },
}

type PurchasePanelProps = {
  price: number
  unit: string
  product: Schemas["Product"]
  /** true: القنوات غير المتاحة لا تظهر أصلاً (صفحة الصندوق) */
  hideUnavailable?: boolean
  /** ملاحظة اختيارية فوق المجموع (مثل مدة التحضير) */
  note?: string
}

export function PurchasePanel({
  price,
  unit,
  product,
  hideUnavailable = false,
  note,
}: PurchasePanelProps) {
  const formatPrice = useFormatPrice()
  const channels: ChannelAvailability = { ...product.channels, events: product.channels.event }
  const visibleChannels = CHANNEL_ORDER.filter(
    (c) => !hideUnavailable || channels[c]
  )
  const [quantity, setQuantity] = useState(1)
  const [channel, setChannel] = useState<OrderChannel>(
    CHANNEL_ORDER.find((c) => channels[c]) ?? "regular"
  )
  const action = ACTIONS[channel]
  const { add, busy } = useAddToCart()

  return (
    <div className="flex flex-col gap-4">
      {/* قنوات الطلب المتاحة: تبويبات قابلة للنقر تملأ عرض البوكس */}
      <section
        aria-labelledby="channels-title"
        className="rounded-xl border border-brand-sand bg-brand-sand/40 p-4"
      >
        <h2
          id="channels-title"
          className="text-xl leading-none font-normal text-brand-olive"
        >
          قنوات الطلب المتاحة:
        </h2>
        <ul
          className="mt-4 grid gap-3"
          style={{
            gridTemplateColumns: `repeat(${visibleChannels.length}, minmax(0, 1fr))`,
          }}
        >
          {visibleChannels.map((item) => {
            const enabled = channels[item]
            const selected = channel === item
            return (
              <li key={item}>
                <button
                  type="button"
                  disabled={!enabled}
                  aria-pressed={selected}
                  onClick={() => setChannel(item)}
                  className={cn(
                    "w-full rounded-lg px-3 py-2 text-base leading-none font-normal whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-olive/50",
                    selected
                      ? "cursor-pointer bg-brand-olive text-white"
                      : enabled
                        ? "cursor-pointer bg-brand-ink/20 text-brand-ink/70 hover:bg-brand-ink/30"
                        : "cursor-not-allowed bg-brand-ink/10 text-brand-ink/40"
                  )}
                >
                  {CHANNEL_LABELS[item]}
                  {!enabled && <span className="sr-only"> (غير متاح)</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* الكمية والمجموع */}
      <section
        aria-label="الكمية وإضافة الطلب"
        className="rounded-xl border border-brand-sand bg-brand-sand/30 p-5"
      >
        <div className="flex items-center justify-between gap-4">
          <span
            id="quantity-label"
            className="text-xl leading-none font-normal text-brand-ink"
          >
            الكمية ({unit})
          </span>

          <div
            role="group"
            aria-labelledby="quantity-label"
            className="flex items-center gap-3 rounded-lg border border-brand-sand bg-white/70 px-2 py-1"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="زيادة الكمية"
              disabled={quantity >= MAX_QUANTITY}
              onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
              className="cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus />
            </Button>
            <span
              aria-live="polite"
              className="min-w-6 text-center text-base text-brand-ink tabular-nums"
            >
              {quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="إنقاص الكمية"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus />
            </Button>
          </div>
        </div>

        {note && (
          <p className="mt-4 rounded-lg bg-brand-sand px-3 py-2.5 text-right font-[Tahoma,sans-serif] text-[13px]/[22.75px] font-normal tracking-normal text-[#665547]">
            {note}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="text-sm text-brand-ink">المجموع</span>
          <span className="text-xl font-bold text-brand-burgundy">
            {formatPrice(price * quantity)}
          </span>
        </div>

        {/* زر الإجراء يتبدل حسب القناة المختارة */}
        <Button
          key={channel}
          type="button"
          variant={action.primary ? "default" : "outline"}
          disabled={!channels[channel] || product.availability === "unavailable"}
          aria-busy={busy}
          onClick={() => void add(String(product.id), { quantity, orderType: channel === "events" ? "event" : channel })}
          className={cn(
            "mt-4 h-11 w-full cursor-pointer rounded-lg text-xl leading-none font-bold transition-all",
            action.primary
              ? PRIMARY_BUTTON_HOVER
              : "border-brand-burgundy bg-transparent text-brand-burgundy hover:bg-brand-burgundy hover:text-white hover:shadow-md"
          )}
        >
          {action.label}
        </Button>
      </section>
    </div>
  )
}
