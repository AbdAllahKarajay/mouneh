/**
 * @component PaymentResultDialog
 * @feature subscriptions
 * @purpose Show the confirmed result of subscription payment with its next actions.
 * @used-by SubscriptionPaymentPage
 */
import { CircleCheckBig, CircleX, Hourglass } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import "@/shared/styles/b-tokens.css"
import { PAYMENT_RESULT_LABELS } from "../labels"

const icons = { succeeded: CircleCheckBig, failed: CircleX, timeout: Hourglass }
const subscriptionsPath = "/account/subscriptions"
const actionClass = "h-auto min-h-[50px] cursor-pointer rounded-[10px] px-2 py-2.5 text-lg leading-none font-bold whitespace-normal min-[506px]:px-6 min-[506px]:text-xl min-[506px]:whitespace-nowrap"
const primaryClass = cn(actionClass, "bg-brand-burgundy bg-clip-border text-(--b-on-primary) hover:bg-brand-burgundy/90")

type PaymentResultDialogProps = {
  planId: string
  onClose: () => void
} & (
  | { result: "succeeded" | "timeout" }
  | { result: "failed"; onRetry: () => void }
)

export function PaymentResultDialog(props: PaymentResultDialogProps) {
  const { result, planId, onClose } = props
  const labels = PAYMENT_RESULT_LABELS[result]
  const Icon = icons[result]
  const succeeded = result === "succeeded"
  const timedOut = result === "timeout"

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent
        dir="rtl"
        showCloseButton={false}
        overlayClassName="bg-(--b-overlay)/49 backdrop-blur-none supports-backdrop-filter:backdrop-blur-none"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          if (event.target instanceof HTMLElement) event.target.focus()
        }}
        className="flex max-h-[calc(100dvh-2rem)] max-w-[min(474px,calc(100%-2rem))] flex-col gap-0 overflow-y-auto rounded-[18px] bg-brand-paper p-[18px] text-center font-sans ring-0 sm:max-w-[474px]"
      >
        <span className={cn("mx-auto grid size-[50px] shrink-0 place-items-center rounded-full text-(--b-field)", succeeded ? "bg-brand-olive" : "bg-brand-burgundy")}>
          <Icon aria-hidden="true" className="size-[34px]" strokeWidth={1.4} />
        </span>
        <DialogTitle className={cn("mt-5 text-2xl leading-none font-bold", succeeded ? "text-brand-olive" : "text-brand-burgundy")}>
          {labels.title}
        </DialogTitle>
        <DialogDescription className={cn("text-base leading-5 font-light text-(--b-text-subtle)", succeeded ? "mt-8" : "mt-3")}>
          {"intro" in labels && <span className="mb-[9px] block text-lg leading-5 text-brand-burgundy">{labels.intro}</span>}
          {labels.description}
          {"followUp" in labels && <span className="block">{labels.followUp}</span>}
        </DialogDescription>
        {"reasons" in labels && (
          <div className="mt-[23px] rounded-[18px] border border-(--b-stroke) bg-brand-cream p-4 text-start">
            <p className="flex min-h-6 items-center text-xl leading-none font-light text-brand-burgundy">{labels.reasonsTitle}</p>
            <ul className="mt-2.5 grid gap-2 text-base leading-5 font-light text-(--b-text-soft)">
              {labels.reasons.map((reason) => (
                <li key={reason} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-brand-burgundy" />
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className={cn("grid grid-cols-[minmax(0,211fr)_minmax(0,213fr)] gap-3.5", result === "failed" ? "mt-[25px]" : "mt-6")}>
          {props.result === "failed" ? (
            <Button type="button" className={primaryClass} onClick={props.onRetry}>{labels.primary}</Button>
          ) : (
            <Button asChild className={primaryClass}>
              <Link replace to={timedOut ? ROUTES.subscriptionCheckout(planId) : subscriptionsPath}>{labels.primary}</Link>
            </Button>
          )}
          <Button asChild variant="outline" className={cn(actionClass, "border-brand-burgundy bg-brand-cream text-brand-burgundy hover:bg-brand-sand hover:text-brand-burgundy")}>
            <Link replace to={timedOut ? subscriptionsPath : ROUTES.home}>{labels.secondary}</Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
