/**
 * @hook useAddToCart
 * @module shared/cart
 * @purpose What an «أضف إلى السلة» button calls: add(productId, { quantity, orderType }).
 * @data GET /products/{id} (the cards carry no grandma id, channels or scheduling), then useCart().addItem.
 * @returns add, busy
 * @rules - Guests may add (س14). Nothing changes on a conflict: CartFeedback asks first.
 *        - A second click while loading is ignored. Boxes are products: same endpoint.
 * @used-by A: ProductCard, PurchasePanel, OccasionsPage
 * @spec concept §5 · work-split contract #1
 */
import { useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { queryKeys, retryTransient, toApiError } from "@/shared/api"
import { getProduct } from "@/features/products/api"
import type { Id } from "@/shared/types/api"
import { useAddToCartStore } from "./add-to-cart-store"
import { useCart, type AddItemOptions } from "./useCart"

const L = {
  missing: "هذا المنتج لم يعد متاحاً.",
  failed: "ما قدرنا نضيف المنتج. تحقق من الاتصال وحاول مرة ثانية.",
}

export function useAddToCart() {
  const client = useQueryClient()
  const { addItem } = useCart()
  const show = useAddToCartStore((s) => s.show)
  const locked = useRef(false)
  const [busy, setBusy] = useState(false)

  async function add(productId: Id, options: AddItemOptions & { feedbackOnSuccess?: boolean } = {}) {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    const { quantity = 1, orderType = "regular" } = options
    try {
      const product = await client.fetchQuery({
        queryKey: queryKeys.product(String(productId)),
        queryFn: ({ signal }) => getProduct(String(productId), signal),
        staleTime: 30_000,
        retry: retryTransient,
      })
      const result = addItem(product, { quantity, orderType })
      if (result.status === "added") {
        if (options.feedbackOnSuccess !== false) show({ kind: "added", name: product.name })
      }
      else if (result.status === "conflict") show({ kind: "conflict", reason: result.reason, product, quantity, orderType })
      else show({ kind: "ineligible", reason: result.reason })
      return result
    } catch (err) {
      const { status } = toApiError(err)
      show({ kind: "failed", text: status >= 400 && status < 500 ? L.missing : L.failed })
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  return { add, busy }
}
