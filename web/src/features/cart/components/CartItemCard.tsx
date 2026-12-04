/**
 * @component CartItemCard
 * @feature cart
 * @purpose One cart line: image, name, grandma, price / unit, quantity stepper, line total and delete.
 * @rules Quantity never goes below 1; deleting is explicit (trash button). It stops at the stock; a line above it (stock dropped) says so.
 *        Prices are display-only (the backend re-prices).
 * @used-by CartPage
 * @spec concept.md §5 · Figma «السلة (شراء عادي)»
 */
import { Minus, Plus, Trash2 } from "lucide-react"
import { ASSETS } from "@/lib/assets"
import type { CartItem } from "@/shared/cart"
import { formatMoney } from "@/shared/lib/format"
import { CART_LABELS as L } from "../labels"

type CartItemCardProps = {
  item: CartItem
  /** null or undefined = no known limit. */
  max: number | null | undefined
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

const stepButton =
  "grid size-[38px] place-items-center rounded-full bg-brand-sand text-brand-burgundy transition-opacity outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-40"

export function CartItemCard({ item, max, onQuantityChange, onRemove }: CartItemCardProps) {
  const limited = max !== null && max !== undefined
  const over = limited && item.quantity > max
  return (
    <li className="relative flex flex-col gap-4 rounded-[20px] border border-(--b-stroke) bg-brand-cream p-4 sm:flex-row sm:gap-[22px]">
      <img
        src={item.imageUrl ?? ASSETS.grandmaIcon}
        alt={item.name}
        className="h-44 w-full shrink-0 rounded-[16px] bg-brand-sand object-cover sm:w-[200px]"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="pe-10">
          <h2 className="text-[28px] leading-[1.6] font-normal text-brand-ink">{item.name}</h2>
          <p className="text-lg leading-6 font-light text-(--b-text-soft)">{L.fromGrandma(item.grandma.name)}</p>
          <p className="text-lg leading-6 font-light text-(--b-text-soft)">
            {formatMoney(item.unitPrice)} / {item.saleUnit}
          </p>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-dashed border-(--b-stroke) pt-4">
          <div className="flex min-w-0 items-center gap-2">
            <div
              role="group"
              aria-label={L.quantity(item.name)}
              className="flex h-[47px] shrink-0 items-center rounded-full border border-brand-sand bg-(--b-field) px-1"
            >
              <button
                type="button"
                aria-label={L.decrease}
                disabled={item.quantity <= 1 || max === 0}
                onClick={() => onQuantityChange(over ? Math.min(item.quantity - 1, max) : item.quantity - 1)}
                className={stepButton}
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span aria-live="polite" className="min-w-[50px] text-center text-lg leading-none">
                {item.quantity}
              </span>
              <button
                type="button"
                aria-label={L.increase}
                disabled={limited && item.quantity + 1 > max}
                onClick={() => onQuantityChange(item.quantity + 1)}
                className={stepButton}
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-w-0">
              <p className="text-base leading-tight font-light text-(--b-text-soft)">{item.saleUnit}</p>
              {limited && !over && <p className="mt-1 text-sm leading-tight font-light text-brand-olive">{L.inStock(max)}</p>}
            </div>
          </div>
          <div>
            <p className="text-sm leading-none font-light text-(--b-text-soft)">{L.itemTotal}</p>
            <p className="mt-2 text-[22px] leading-none font-bold whitespace-nowrap text-brand-burgundy">
              {formatMoney(item.unitPrice * item.quantity)}
            </p>
          </div>
        </div>
        {over && (
          <p role="alert" className="mt-3 text-sm leading-snug font-normal text-brand-burgundy">
            {max === 0 ? L.outOfStock : L.overStock(max)}
          </p>
        )}
      </div>
      <button
        type="button"
        aria-label={L.remove(item.name)}
        onClick={onRemove}
        className="absolute end-4 top-[204px] grid size-9 place-items-center rounded-full text-brand-burgundy outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange sm:top-4"
      >
        <Trash2 className="size-[18px]" aria-hidden="true" />
      </button>
    </li>
  )
}
