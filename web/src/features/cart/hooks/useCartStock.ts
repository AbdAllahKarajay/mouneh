/**
 * @hook useCartStock
 * @feature cart
 * @purpose The most that can be ordered of each product in the cart, live from the server.
 * @data GET /products/{id} (stock, availability)
 * @returns product id → max (null = no limit: made to order; undefined = not known yet, so nothing is blocked)
 * @rules A removed or unavailable product has max 0. The server checks again at checkout (OUT_OF_STOCK).
 * @used-by CartPage
 * @spec concept §5 · swagger Product.stock
 */
import { useQueries } from "@tanstack/react-query"
import { productOptions } from "@/features/products/queries"
import { toApiError } from "@/shared/api"
import { maxQuantity, type CartItem } from "@/shared/cart"
import type { Id } from "@/shared/types/api"

export function useCartStock(items: CartItem[]): Record<Id, number | null | undefined> {
  const results = useQueries({
    queries: items.map(({ productId }) => productOptions(productId)),
  })
  return Object.fromEntries(
    items.map(({ productId }, i) => {
      const { data, error } = results[i]
      if (data) return [productId, maxQuantity(data)]
      return [productId, error && toApiError(error).status === 404 ? 0 : undefined]
    }),
  )
}
