/**
 * @component CartUndo
 * @feature cart
 * @purpose After a line is deleted: «حذفنا … من سلتك» with «تراجع» for 5 seconds (MOTION_PLAN, decision 2026-12-05).
 * @rules - One at a time: a new deletion replaces the previous offer. Closes by itself after 5 s or after «تراجع».
 *        - «تراجع» puts the line back (useCart().restoreItem); if the cart changed so it no longer fits, says so instead.
 *        - A polite live region; rises in from the bottom (m-enter). Same place and look as CartFeedback.
 * @used-by CartPage
 */
import "@/shared/styles/motion.css"
import { useEffect, useState } from "react"
import { Undo2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { CART_LABELS as L } from "../labels"

const HIDE_AFTER = 5000

export type UndoOffer = { id: number; name: string; restore: () => boolean }

export function CartUndo({ offer, onDone }: { offer: UndoOffer | null; onDone: () => void }) {
  const [failedId, setFailedId] = useState<number | null>(null)
  const failed = offer !== null && failedId === offer.id

  useEffect(() => {
    if (!offer) return
    const timer = setTimeout(onDone, HIDE_AFTER)
    return () => clearTimeout(timer)
  }, [offer, onDone])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      {offer && (
        <div
          key={offer.id}
          className={cn(
            "m-enter pointer-events-auto flex max-w-full items-center gap-4 rounded-[14px] border bg-brand-cream py-3 ps-5 pe-3 text-base font-light shadow-[0_8px_24px_rgb(43_26_20/0.18)]",
            failed ? "border-brand-burgundy/40 text-brand-burgundy" : "border-(--b-stroke) text-brand-ink",
          )}
        >
          <span className="min-w-0">{failed ? L.undoFailed : L.removed(offer.name)}</span>
          {!failed && (
            <button
              type="button"
              onClick={() => (offer.restore() ? onDone() : setFailedId(offer.id))}
              className="m-press flex shrink-0 items-center gap-1.5 rounded-[10px] bg-brand-sand px-3 py-1.5 font-normal text-brand-burgundy outline-none hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange"
            >
              <Undo2 className="size-4" aria-hidden="true" />
              {L.undo}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
