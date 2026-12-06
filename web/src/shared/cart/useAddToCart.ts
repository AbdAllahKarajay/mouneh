/**
 * @hook useAddToCart
 * @module shared/cart
 * @purpose What an «أضف إلى السلة» button calls: add(productId, { quantity, orderType }).
 * @data GET /products/{id} (the cards carry no grandma id, channels or scheduling), then update the initiating cart.
 * @returns add, busy
 * @rules - Guests may add (س14). Nothing changes on a conflict: CartFeedback asks first.
 *        - A second click while loading is ignored. Boxes are products: same endpoint.
 *        - Motion: a real add sends the product picture flying from the pressed button to the header cart (flyToCart).
 * @used-by A: ProductCard, PurchasePanel, OccasionsPage
 * @spec concept §5 · work-split contract #1
 */
import { useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toApiError } from "@/shared/api"
import { useAuthStore } from "@/shared/auth/auth-store"
import { productOptions } from "@/features/products/queries"
import type { Id } from "@/shared/types/api"
import { useAddToCartStore } from "./add-to-cart-store"
import { maxQuantity } from "./cart-rules"
import { getCart, useCartStore } from "./cart-store"
import { flyToCart, pressedRect } from "./fly-to-cart"
import type { AddItemOptions } from "./useCart"

const L = {
  missing: "هذا المنتج لم يعد متاحاً.",
  failed: "ما قدرنا نضيف المنتج. تحقق من الاتصال وحاول مرة ثانية.",
  stock: (name: string, max: number, inCart: number) =>
    inCart === 0
      ? `المتوفر من ${name} حالياً ${max} فقط.`
      : inCart >= max
        ? `وصلت للحد المتوفر من ${name}: عندك ${inCart} بالسلة.`
        : `المتوفر من ${name} حالياً ${max} فقط، وعندك منه ${inCart} بالسلة.`,
}

export function useAddToCart() {
  const client = useQueryClient()
  const show = useAddToCartStore((s) => s.show)
  const locked = useRef(false)
  const [busy, setBusy] = useState(false)

  async function add(productId: Id, options: AddItemOptions & { feedbackOnSuccess?: boolean } = {}) {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    const { quantity = 1, orderType = "regular" } = options
    const { user, sessionKey } = useAuthStore.getState()
    const owner = user ? String(user.id) : "guest"
    function sessionChanged() {
      const current = useAuthStore.getState()
      return current.user?.id !== user?.id || current.sessionKey !== sessionKey
    }
    const source = pressedRect() // before the request: the button may move or unmount meanwhile
    try {
      const product = await client.fetchQuery(productOptions(String(productId)))
      if (sessionChanged()) return
      const cart = useCartStore.getState()
      const result = cart.addItem(owner, product, quantity, orderType)
      if (result.status === "added") {
        flyToCart(source, product.images[0]?.image_url ?? null)
        if (options.feedbackOnSuccess !== false) show({ kind: "added", name: product.name })
      }
      else if (result.status === "conflict") show({ kind: "conflict", reason: result.reason, product, quantity, orderType })
      else if (result.reason === "stock") {
        const inCart = getCart(cart.carts, owner).items.find((i) => i.productId === String(product.id))?.quantity ?? 0
        show({ kind: "failed", text: L.stock(product.name, maxQuantity(product) ?? 0, inCart) })
      } else show({ kind: "ineligible", reason: result.reason })
      return result
    } catch (err) {
      if (sessionChanged()) return
      const { status } = toApiError(err)
      show({ kind: "failed", text: status >= 400 && status < 500 ? L.missing : L.failed })
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  return { add, busy }
}
