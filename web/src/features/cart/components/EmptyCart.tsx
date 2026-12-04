/**
 * @component EmptyCart
 * @feature cart
 * @purpose Empty state of the cart: icon, message and a link to the products.
 * @rules Rises in (m-enter), also right after the last line is deleted.
 * @used-by CartPage
 * @spec Figma «السلة في حال عدم وجود منتجات»
 */
import "@/shared/styles/motion.css"
import { ShoppingCart } from "lucide-react"
import { Link } from "react-router-dom"
import { CART_LABELS } from "../labels"

const L = CART_LABELS.empty

export function EmptyCart() {
  return (
    <section className="m-enter flex min-h-[540px] flex-col items-center justify-center px-4 text-center">
      <span className="grid size-[63px] place-items-center rounded-full bg-brand-sand text-brand-burgundy">
        <ShoppingCart className="size-8" aria-hidden="true" />
      </span>
      <h1 className="mt-9 text-[22px] leading-tight font-bold text-brand-burgundy">{L.title}</h1>
      <p className="mt-4 text-base leading-snug font-normal text-(--b-text-subtle)">{L.description}</p>
      <Link
        to="/products"
        className="mt-7 grid h-[49px] min-w-[159px] place-items-center rounded-[10px] bg-brand-burgundy px-9 text-base leading-none font-light text-(--b-on-primary) transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange"
      >
        {L.action}
      </Link>
    </section>
  )
}
