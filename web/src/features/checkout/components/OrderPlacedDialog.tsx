/**
 * @component OrderPlacedDialog
 * @feature checkout
 * @purpose Success popup after the order is created (560px, check circle, title, text, one action).
 * @rules - Figma text only when nothing is left to pay (cash) or the payment succeeded; an electronic order still waiting
 *          or failed says so and offers a retry (not designed).
 *        - Event orders end on «مشاهدة طلباتي», the others on «إكمال التصفح». Closing goes home.
 * @data usePlacedOrder
 * @used-by CheckoutPage
 * @spec Figma «في حال النجاح» · concept §10
 */
import { Check, Clock, LoaderCircle } from "lucide-react"
import { Dialog } from "radix-ui"
import { useNavigate } from "react-router-dom"
import type { Order, PaymentMethod } from "@/shared/types/api"
import { SubmitButton } from "@/shared/ui/feedback"
import { DialogCloseButton } from "@/shared/ui/IconDialog"
import { usePlacedOrder } from "../hooks/usePlacedOrder"
import { CHECKOUT_LABELS } from "../labels"

const L = CHECKOUT_LABELS.placed

type OrderPlacedDialogProps = { order: Order; method: PaymentMethod }

export function OrderPlacedDialog({ order, method }: OrderPlacedDialogProps) {
  const navigate = useNavigate()
  const { status, retry, message } = usePlacedOrder(order.id, method)
  const confirmed = status === "confirmed"
  const canRetry = status === "failed" || (status === "pending" && Boolean(message))
  const toOrders = order.order_type === "event"
  const Icon = confirmed ? Check : status === "starting" ? LoaderCircle : Clock
  const leave = (path: string) => navigate(path, { replace: true })

  return (
    <Dialog.Root open onOpenChange={(open) => !open && leave("/")}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-(--b-overlay)/49" />
        <Dialog.Content
          onInteractOutside={(event) => event.preventDefault()}
          className="fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100%-2rem)] w-[560px] max-w-[calc(100%-2rem)] flex-col items-center overflow-y-auto rounded-[16px] border border-brand-sand bg-brand-cream px-6 pt-16 pb-8 sm:pt-20 sm:pb-10 text-center outline-none sm:px-10"
        >
          <DialogCloseButton label={L.close} />
          <span className="grid size-[84px] place-items-center rounded-full bg-brand-sand text-brand-olive">
            <Icon className={status === "starting" ? "size-9 animate-spin" : "size-9"} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <Dialog.Title className="pt-6 text-3xl leading-tight font-bold sm:text-4xl sm:leading-[45px] text-brand-burgundy">
            {confirmed ? L.title : L.pendingTitle}
          </Dialog.Title>
          <Dialog.Description aria-live="polite" className="pt-5 text-lg leading-[22px] font-light text-(--b-text-soft)">
            {confirmed ? L.text : message ?? (status === "failed" ? L.failedText : L.pendingText)}
          </Dialog.Description>
          {canRetry && (
            <SubmitButton type="button" onClick={retry} className="mt-[18px] h-[49px]">
              {status === "pending" ? L.resumePayment : L.retryPayment}
            </SubmitButton>
          )}
          <SubmitButton
            type="button"
            onClick={() => leave(toOrders ? "/account/orders" : "/products")}
            className={
              canRetry
                ? "mt-2.5 h-[49px] border border-brand-burgundy bg-transparent text-brand-burgundy"
                : "mt-[18px] h-[49px]"
            }
          >
            {toOrders ? L.orders : L.browse}
          </SubmitButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
