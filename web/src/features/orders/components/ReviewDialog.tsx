/**
 * @component ReviewDialog
 * @feature orders
 * @purpose Rates each product of a delivered order: stars (required) and an optional comment, sent one by one.
 * @rules Product pictures load behind a sand block (ProductThumb).
 *        The picked star pops (m-pop).
 *        One review per item (no edit). Items already reviewed show their stars. «إرسال التقييم» needs at least one star.
 *        409: REVIEW_WINDOW_EXPIRED / REVIEW_ALREADY_EXISTS / ORDER_NOT_DELIVERED have their own message.
 * @data useReviewItem (POST /orders/{id}/reviews)
 * @used-by OrderDetailsPage
 * @spec concept §3.9-ج (التقييم) · Figma «Dialog» تقييم المنتجات
 */
import "@/shared/styles/motion.css"
import { useId, useState } from "react"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { toApiError } from "@/shared/api"
import type { Id, Order, OrderItem } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { DialogButton, IconDialog } from "@/shared/ui/IconDialog"
import { useReviewItem } from "../hooks/queries"
import { ProductThumb } from "./ProductThumb"
import { ORDER_ERROR, REVIEW_LABELS as L } from "../labels"

type ReviewDialogProps = { order: Order; images: Record<Id, string | undefined>; open: boolean; onClose: () => void }

export function ReviewDialog({ order, images, open, onClose }: ReviewDialogProps) {
  return (
    <IconDialog
      open={open}
      onClose={onClose}
      icon={Star}
      title={L.title}
      wide
      description={
        <>
          <p>{L.question}</p>
          <p>
            {L.share} <strong className="font-normal" dir="ltr">#{order.id}</strong>
          </p>
        </>
      }
    >
      <ul className="flex flex-col gap-3.5">
        {order.items.map((item) => (
          <ReviewItem key={item.id} orderId={order.id} item={item} image={images[item.product_id]} />
        ))}
      </ul>
      <div className="mt-3.5 flex">
        <DialogButton variant="outline" onClick={onClose}>
          {L.close}
        </DialogButton>
      </div>
    </IconDialog>
  )
}

const ERRORS: Record<string, string> = {
  REVIEW_WINDOW_EXPIRED: L.expired,
  REVIEW_ALREADY_EXISTS: L.exists,
  ORDER_NOT_DELIVERED: L.notDelivered,
}

function ReviewItem({ orderId, item, image }: { orderId: Id; item: OrderItem; image: string | undefined }) {
  const id = useId()
  const review = useReviewItem(orderId)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [error, setError] = useState<string | null>(null)
  const published = item.review

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const text = comment.trim()
    if (text.length > 2000) return setError(L.tooLong)
    setError(null)
    review.mutate(
      { itemId: item.id, rating, comment: text || undefined },
      { onError: (err) => setError(ERRORS[toApiError(err).code] ?? ORDER_ERROR) },
    )
  }

  return (
    <li className="rounded-[14px] border border-(--b-stroke) bg-(--b-surface)/70 p-3.5">
      <div className="flex items-center gap-3">
        <ProductThumb src={image} />
        <div className="min-w-0">
          <p className="text-base leading-tight font-normal">{item.product_name}</p>
          <p className="mt-2 text-sm leading-none font-light text-(--b-text-subtle)">
            {published || review.isSuccess ? L.done : L.pick}
          </p>
        </div>
      </div>

      {published ? (
        <>
          <p role="img" aria-label={L.stars(published.rating)} className="mt-4 flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <StarIcon key={n} filled={n <= published.rating} />
            ))}
          </p>
          {published.comment && <p className="mt-3 text-center text-sm font-light wrap-anywhere text-(--b-text-soft)">{published.comment}</p>}
        </>
      ) : item.can_review ? (
        <form noValidate onSubmit={submit}>
          <div role="radiogroup" aria-label={item.product_name} className="mt-4 flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer rounded-full has-focus-visible:ring-2 has-focus-visible:ring-brand-orange">
                <input
                  type="radio"
                  name={`${id}-stars`}
                  className="sr-only"
                  aria-label={L.stars(n)}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                />
                <StarIcon key={n === rating ? `picked-${n}` : n} filled={n <= rating} pop={n === rating} />
              </label>
            ))}
          </div>
          <label htmlFor={id} className="mt-4 block text-sm leading-none font-light">
            {L.comment}
          </label>
          <textarea
            id={id}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder={L.placeholder}
            className="mt-2 min-h-16 w-full resize-y rounded-[10px] border border-(--b-stroke) bg-brand-cream px-3 py-2.5 text-sm leading-snug font-light outline-none placeholder:text-(--b-text-subtle)/70 focus:border-brand-orange"
          />
          {error && <FormAlert className="mt-2">{error}</FormAlert>}
          <div className="mt-3 flex">
            <DialogButton type="submit" disabled={rating === 0} loading={review.isPending} className="min-h-[38px] text-sm">
              {L.submit}
            </DialogButton>
          </div>
        </form>
      ) : (
        <p className="mt-3 text-center text-sm font-light text-(--b-text-subtle)">{L.expired}</p>
      )}
    </li>
  )
}

function StarIcon({ filled, pop = false }: { filled: boolean; pop?: boolean }) {
  return (
    <Star
      aria-hidden="true"
      strokeWidth={1.8}
      className={cn("size-7 transition-transform hover:scale-110", pop && "m-pop", filled ? "fill-brand-orange text-brand-orange" : "text-(--b-text-subtle)/70")}
    />
  )
}
