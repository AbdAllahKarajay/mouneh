/**
 * @component CancelOrderDialog
 * @feature orders
 * @purpose Confirms cancelling an order with an optional reason.
 * @rules Reason ≤ 1000. 409 INVALID_STATE_TRANSITION = no longer cancellable: the order is refetched and the message stays.
 * @data useCancelOrder (POST /orders/{id}/cancel)
 * @used-by OrderDetailsPage
 * @spec concept §3.9-ج · Figma «Dialog» إلغاء الطلب
 */
import { useId, useState, type SVGProps } from "react"
import { toApiError } from "@/shared/api"
import type { Id } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { DialogButton, IconDialog } from "@/shared/ui/IconDialog"
import { useCancelOrder } from "../hooks/queries"
import { CANCEL_LABELS as L, ORDER_ERROR } from "../labels"

type CancelOrderDialogProps = { orderId: Id; open: boolean; onClose: () => void }

export function CancelOrderDialog({ orderId, open, onClose }: CancelOrderDialogProps) {
  return (
    <IconDialog
      open={open}
      onClose={onClose}
      icon={BagX}
      tone="burgundy"
      title={L.title}
      description={
        <>
          <p className="text-lg text-brand-ink">
            {L.question} <span dir="ltr">#{orderId}</span>؟
          </p>
          <p>{L.warning}</p>
        </>
      }
    >
      <CancelForm orderId={orderId} onClose={onClose} />
    </IconDialog>
  )
}

/** Figma bag with a cross (not in lucide). */
function BagX(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4.5 8.5h15l1 12h-17l1-12ZM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5M10 12.5l4 4m0-4-4 4" />
    </svg>
  )
}

function CancelForm({ orderId, onClose }: { orderId: Id; onClose: () => void }) {
  const id = useId()
  const cancel = useCancelOrder(orderId)
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const text = reason.trim()
    if (text.length > 1000) return setError(L.tooLong)
    setError(null)
    cancel.mutate(text || undefined, {
      onSuccess: onClose,
      onError: (err) => setError(toApiError(err).isConflict ? L.conflict : ORDER_ERROR),
    })
  }

  return (
    <form noValidate onSubmit={submit}>
      <label htmlFor={id} className="text-base leading-none font-normal">
        {L.reason} <span className="font-light text-(--b-text-subtle)">{L.optional}</span>
      </label>
      <textarea
        id={id}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder={L.placeholder}
        className="mt-2 min-h-[94px] w-full resize-y rounded-[10px] border border-(--b-stroke) bg-(--b-surface) px-3.5 py-3 text-base leading-snug font-light outline-none placeholder:text-(--b-text-subtle)/70 focus:border-brand-orange"
      />
      {error && <FormAlert className="mt-3">{error}</FormAlert>}
      <div className="mt-5 flex gap-3">
        <DialogButton type="submit" loading={cancel.isPending}>
          {L.confirm}
        </DialogButton>
        <DialogButton variant="outline" onClick={onClose}>
          {L.back}
        </DialogButton>
      </div>
    </form>
  )
}
