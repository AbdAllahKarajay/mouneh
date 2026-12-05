import type { CartItem } from "@/shared/cart"
import type { OrderPreview } from "@/shared/types/api"

export type PriceChange = { name: string; before: number; now: number }

export function requiresPriceConsent(
  items: CartItem[], quote: OrderPreview, previousTotal: number | null, force = false,
) {
  const changes = quote.items.flatMap((line): PriceChange[] => {
    const item = items.find((entry) => entry.productId === String(line.product_id))
    return item && item.unitPrice !== line.unit_price
      ? [{ name: line.name, before: item.unitPrice, now: line.unit_price }]
      : []
  })
  return { changes, required: force || changes.length > 0 || (previousTotal !== null && quote.total_amount !== previousTotal) }
}
