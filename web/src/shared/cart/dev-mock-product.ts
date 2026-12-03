/**
 * @module shared/cart/dev-mock-product
 * @purpose DEV ONLY: Part A's pages still list mock products whose ids are words ("warak-enab"), unknown to the backend.
 *          This finds the mock product so «أضف إلى السلة» works on those pages. Checkout on the real backend rejects them.
 * @rules Loaded only while MSW is on. Remove when Part A's catalog reads the real API.
 * @used-by useAddToCart
 */
import { MOCK_PRODUCTS } from "@/mocks/data/products"
import type { Id, Product } from "@/shared/types/api"

/** Cards drawn by Part A without an entry in its mock products. */
const EXTRA: Record<string, { base: Id; patch: Partial<Product> }> = {
  "occasion-warak-enab": {
    base: "warak-enab",
    patch: { price: 520_000, sale_unit: "صينية", grandma: { id: "2", name: "أم خالد" } },
  },
  makdous: { base: "apricot-jam", patch: { name: "مكدوس", images: [] } },
}

export function findDevMockProduct(id: Id): Product | null {
  const extra = EXTRA[id]
  const base = MOCK_PRODUCTS.find((p) => p.id === (extra?.base ?? id))
  return base ? ({ ...base, ...extra?.patch, id } as Product) : null
}
