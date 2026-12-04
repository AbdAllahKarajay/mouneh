/**
 * @component CartFeedback
 * @module shared/cart
 * @purpose Site-wide answer to «أضف إلى السلة»: a short notice, or the conflict popup (concept §5).
 * @rules The cart changes only when the customer picks «تفريغ السلة والبدء من جديد»; closing keeps it as it is.
 *        Not designed in Figma: uses the checkout popup style. The notice rises in (m-enter).
 * @uses Popup, useCart().replaceWith, useAddToCartStore
 * @used-by HeaderActions (mounted on every page with a header)
 */
import "@/shared/styles/b-tokens.css"
import "@/shared/styles/motion.css"
import { useEffect } from "react"
import { X } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Popup, PopupAction } from "@/shared/ui/Popup"
import { useAddToCartStore } from "./add-to-cart-store"
import type { CartConflictReason, CartIneligibleReason } from "./cart-types"
import { useCart } from "./useCart"

const HIDE_AFTER = 5000

const CONFLICT: Record<CartConflictReason, { title: string; text: string }> = {
  order_type: {
    title: "سلتك فيها نوع طلب مختلف",
    text: "السلة بتقبل نوع طلب واحد: شراء عادي أو شحن خارجي أو مناسبة. فيك تكمّل بسلتك الحالية، أو تفرّغها وتبدأ بهالمنتج.",
  },
  grandma: {
    title: "سلتك من جدّة ثانية",
    text: "السلة بتقبل منتجات من جدّة واحدة بس. فيك تكمّل بسلتك الحالية، أو تفرّغها وتبدأ بهالمنتج.",
  },
  scheduling: {
    title: "ما بينجمعوا بنفس الطلب",
    text: "ما فينا نجمع منتج يُحضَّر عند الطلب مع منتج ما بيسمح بالجدولة. فيك تكمّل بسلتك الحالية، أو تفرّغها وتبدأ بهالمنتج.",
  },
}

const INELIGIBLE: Record<CartIneligibleReason, string> = {
  channel: "هذا المنتج غير متاح لهذا النوع من الطلبات.",
  unavailable: "هذا المنتج غير متوفر حالياً.",
  stock: "الكمية المطلوبة أكبر من المتوفر حالياً.",
}

const L = {
  added: (name: string) => `أضفنا ${name} إلى سلتك.`,
  viewCart: "عرض السلة",
  keep: "الاحتفاظ بالسلة",
  replace: "تفريغ السلة والبدء من جديد",
  close: "إغلاق",
}

export function CartFeedback() {
  const { outcome, show, dismiss } = useAddToCartStore()
  const { replaceWith } = useCart()
  const conflict = outcome?.kind === "conflict" ? outcome : null
  const notice = outcome && outcome.kind !== "conflict" ? outcome : null

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(dismiss, HIDE_AFTER)
    return () => clearTimeout(timer)
  }, [notice, dismiss])

  function startOver() {
    if (!conflict) return
    const { product, quantity, orderType } = conflict
    const result = replaceWith(product, { quantity, orderType })
    if (result.status === "ineligible") show({ kind: "ineligible", reason: result.reason })
    else show({ kind: "added", name: product.name })
  }

  return (
    <>
      <Popup
        open={conflict !== null}
        title={conflict ? CONFLICT[conflict.reason].title : ""}
        description={conflict ? CONFLICT[conflict.reason].text : ""}
        onClose={dismiss}
        actions={
          <>
            <PopupAction variant="outline" onClick={dismiss}>
              {L.keep}
            </PopupAction>
            <PopupAction onClick={startOver}>{L.replace}</PopupAction>
          </>
        }
      />
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {notice && (
          <div
            key={notice.kind === "added" ? `added-${notice.name}` : notice.kind}
            className={cn(
              "m-enter pointer-events-auto flex max-w-full items-center gap-4 rounded-[14px] border bg-brand-cream py-3 ps-5 pe-3 text-base font-light shadow-[0_8px_24px_rgb(43_26_20/0.18)]",
              notice.kind === "added" ? "border-brand-olive/40 text-brand-olive" : "border-brand-burgundy/40 text-brand-burgundy",
            )}
          >
            <span className="min-w-0">
              {notice.kind === "added" ? L.added(notice.name) : notice.kind === "ineligible" ? INELIGIBLE[notice.reason] : notice.text}
            </span>
            {notice.kind === "added" && (
              <Link
                to="/cart"
                onClick={dismiss}
                className="shrink-0 rounded-sm font-bold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                {L.viewCart}
              </Link>
            )}
            <button
              type="button"
              aria-label={L.close}
              onClick={dismiss}
              className="grid size-8 shrink-0 place-items-center rounded-full outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </>
  )
}
