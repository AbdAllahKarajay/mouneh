/**
 * @page CartPage
 * @feature cart
 * @purpose The local cart: items, summary, delivery slot of a scheduled order, and the empty state.
 * @data useCart (localStorage) · GET /products/{id} for the stock of each line.
 * @rules Three Figma variants (regular / shipping / event) differ only by the order-type chip.
 *        «مجدول» appears when the cart requires scheduling or a slot was picked at checkout.
 *        A deleted line leaves with motion and offers «تراجع» for 5 s (CartUndo + useCart().restoreItem).
 * @used-by router (/cart), HeaderActions
 * @spec concept.md §5 · Figma «السلة»
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import { useCallback, useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { useCart } from "@/shared/cart"
import { useScrollTopOnNavigate } from "@/shared/lib/useScrollTopOnNavigate"
import { MergeCartDialog } from "@/shared/cart/MergeCartDialog"
import { CartItemCard } from "../components/CartItemCard"
import { CartSummary } from "../components/CartSummary"
import { CartUndo, type UndoOffer } from "../components/CartUndo"
import { DeliveryDateCard } from "../components/DeliveryDateCard"
import { EmptyCart } from "../components/EmptyCart"
import { useCartStock } from "../hooks/useCartStock"
import { CART_LABELS as L } from "../labels"
import { fillDemoCart } from "../lib/demo-cart"

export function CartPage() {
  useScrollTopOnNavigate()
  const cart = useCart()
  const { clear, addItem } = cart
  const [undo, setUndo] = useState<UndoOffer | null>(null)
  const closeUndo = useCallback(() => setUndo(null), [])
  const undoId = useRef(0)

  function remove(productId: string, name: string) {
    const previous = { orderType: cart.orderType, items: cart.items, schedule: cart.schedule }
    cart.removeItem(productId)
    undoId.current += 1
    setUndo({ id: undoId.current, name, restore: () => cart.restoreItem(previous, productId) })
  }
  const stock = useCartStock(cart.items)
  const blocked = cart.items.some((i) => i.quantity > (stock[i.productId] ?? Infinity))
  const [params, setParams] = useSearchParams()
  const demo = import.meta.env.DEV ? params.get("demo") : null

  useEffect(() => {
    if (!demo) return
    void fillDemoCart(demo, { clear, addItem })
      .catch(() => undefined)
      .finally(() => setParams({}, { replace: true }))
  }, [demo, clear, addItem, setParams])

  const scheduled = cart.orderType === "regular" && (cart.scheduling === "required" || cart.schedule !== undefined)

  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) pb-12">
      <Container className="m-enter max-w-[1384px]">
        {cart.items.length === 0 || !cart.orderType ? (
          <EmptyCart />
        ) : (
          <>
            <h1 className="pt-10 pb-8 text-[40px] leading-none font-bold text-brand-burgundy lg:pt-16 lg:pb-11">{L.title}</h1>
            <div className="grid items-start gap-x-7 gap-y-6 lg:grid-cols-[minmax(0,882fr)_minmax(0,409fr)]">
              <div className="flex min-w-0 flex-col gap-4">
                <ul className="flex flex-col gap-4">
                  {cart.items.map((item) => (
                    <CartItemCard
                      key={item.productId}
                      item={item}
                      max={stock[item.productId]}
                      onQuantityChange={(quantity) => cart.setQuantity(item.productId, quantity)}
                      onRemove={() => remove(item.productId, item.name)}
                    />
                  ))}
                </ul>
                {scheduled && <DeliveryDateCard schedule={cart.schedule} />}
              </div>
              <CartSummary orderType={cart.orderType} scheduled={scheduled} subtotal={cart.subtotal} blocked={blocked} />
            </div>
          </>
        )}
      </Container>
      <MergeCartDialog />
      <CartUndo offer={undo} onDone={closeUndo} />
    </div>
  )
}
