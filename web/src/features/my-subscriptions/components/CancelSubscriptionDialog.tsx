/**
 * @component CancelSubscriptionDialog
 * @feature my-subscriptions
 * @purpose Confirms the cancellation request, then shows that it was sent.
 * @rules - A request, not a cancellation: the admin reviews it. Figma has no reason field, so none is sent (optional in the API).
 *        - A refusal (409: no longer cancellable or already requested) stays in the dialog; the details are refetched.
 * @data useRequestCancellation (POST /subscriptions/{id}/cancellation-requests)
 * @used-by SubscriptionDetailsPage
 * @spec concept §6 · Figma «Dialog» طلب إلغاء الاشتراك، تم إرسال طلب الإلغاء بنجاح
 */
import { useState } from "react"
import { CalendarX, CircleCheck, Info } from "lucide-react"
import { toApiError } from "@/shared/api"
import type { Subscription } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { DialogButton, IconDialog } from "@/shared/ui/IconDialog"
import { useRequestCancellation } from "../api"
import { DETAILS_LABELS } from "../labels"

const L = DETAILS_LABELS.dialog
const SENT = DETAILS_LABELS.sent

type CancelSubscriptionDialogProps = { subscription: Subscription; open: boolean; onClose: () => void }

export function CancelSubscriptionDialog({ subscription, open, onClose }: CancelSubscriptionDialogProps) {
  const request = useRequestCancellation(subscription.id)
  const [sent, setSent] = useState(false)

  function close() {
    if (request.isPending) return
    request.reset()
    onClose()
  }

  return (
    <>
      <IconDialog
        open={open && !sent}
        onClose={close}
        icon={CalendarX}
        tone="burgundy"
        title={L.title}
        description={<p>{L.question(subscription.plan.name)}</p>}
        confirm
      >
        <p className="flex items-center gap-2.5 rounded-[10px] bg-brand-sand px-4 py-2.5 text-sm leading-snug font-light text-(--b-text-soft)">
          <Info className="size-5 shrink-0 text-brand-burgundy" aria-hidden="true" />
          {L.policy}
        </p>
        {request.isError && <FormAlert className="mt-3">{toApiError(request.error).isConflict ? L.conflict : L.error}</FormAlert>}
        <div className="mt-5 flex gap-3">
          <DialogButton
            variant="outline"
            large
            loading={request.isPending}
            onClick={() => request.mutate(undefined, { onSuccess: () => setSent(true) })}
          >
            {L.confirm}
          </DialogButton>
          <DialogButton large disabled={request.isPending} onClick={close}>
            {L.back}
          </DialogButton>
        </div>
      </IconDialog>

      <IconDialog
        open={open && sent}
        onClose={() => {
          setSent(false)
          close()
        }}
        icon={CircleCheck}
        tone="olive"
        title={SENT.title}
        description={<p>{SENT.text}</p>}
        confirm
      >
        <div className="flex">
          <DialogButton
            large
            onClick={() => {
              setSent(false)
              close()
            }}
          >
            {SENT.ok}
          </DialogButton>
        </div>
      </IconDialog>
    </>
  )
}
