/**
 * @component PaymentStep
 * @feature checkout
 * @purpose Step 4: cash on delivery or electronic (regular); electronic only for shipping and event.
 * @rules - Cash stays visible but disabled for shipping/event, as drawn. Regular preselects the first method.
 *        - Payment itself starts after the order is created (POST /payments needs order_id), so the button is «تابع»
 *          instead of Figma's «ادفع الآن» / «ادفع وأرسل الطلب» (ك3).
 *        - Electronic payment shows «بيانات البطاقة» (CardDetails, same form as the subscription payment screen) for
 *          every order type; «تابع» waits until it is valid (cardSchema). The card goes back to CheckoutFlow memory only:
 *          it is not part of the draft, the storage or any request.
 * @data GET /payment-methods
 * @used-by CheckoutFlow
 * @spec concept §5 (سياسة الدفع) · Figma «الدفع»
 */
import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { CreditCard, HandCoins } from "lucide-react"
import type { OrderType, PaymentMethod } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { Notice } from "@/shared/ui/Notice"
import { QueryGate } from "@/shared/ui/QueryGate"
import { SkeletonChoices } from "@/shared/ui/Skeleton"
import { CardDetails } from "../components/CardDetails"
import { ChoiceCard, ContinueButton } from "../components/StepCard"
import { usePaymentMethods } from "../hooks/queries"
import { CHECKOUT_LABELS } from "../labels"
import { cardSchema, type CardValues } from "../schemas"

const L = CHECKOUT_LABELS.payment

type PaymentStepProps = {
  orderType: OrderType
  value: PaymentMethod | null
  /** The card typed earlier in this visit (memory only), to refill the form after «تعديل». */
  card: CardValues | null
  onSubmit: (method: PaymentMethod, card: CardValues | null) => void
}

export function PaymentStep(props: PaymentStepProps) {
  const methods = usePaymentMethods()
  return <QueryGate queries={[methods]} skeleton={<SkeletonChoices count={2} />}>{() => <MethodPicker {...props} methods={methods.data ?? []} />}</QueryGate>
}

function MethodPicker({ orderType, value, card, onSubmit, methods }: PaymentStepProps & { methods: PaymentMethod[] }) {
  const electronicOnly = orderType !== "regular"
  const allowed = methods.filter((m) => !electronicOnly || m.type === "electronic")
  const shown = electronicOnly ? [...allowed, ...methods.filter((m) => m.type !== "electronic")] : methods
  const [selectedId, setSelectedId] = useState(value?.id ?? allowed.at(0)?.id)
  const selected = allowed.find((m) => m.id === selectedId)
  const electronic = selected?.type === "electronic"
  const cardForm = useForm<CardValues>({
    resolver: zodResolver(cardSchema),
    mode: "onTouched",
    defaultValues: card ?? { holder: "", number: "", expiry: "", cvv: "" },
  })

  if (allowed.length === 0) return <FormAlert>{L.none}</FormAlert>

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (!selected) return
        if (electronic) void cardForm.handleSubmit((values) => onSubmit(selected, values))(event)
        else onSubmit(selected, null)
      }}
    >
      <div role="radiogroup" aria-label={CHECKOUT_LABELS.review.payment} className="grid gap-4 sm:grid-cols-2">
        {shown.map((method) => {
          const cash = method.type === "cash_on_delivery"
          const Icon = cash ? HandCoins : CreditCard
          return (
            <ChoiceCard
              key={method.id}
              name="payment"
              checked={method.id === selectedId}
              disabled={!allowed.includes(method)}
              onChange={() => setSelectedId(method.id)}
              className="min-h-[60px] rounded-[10px] py-2"
            >
              <span className="grid size-[42px] shrink-0 place-items-center rounded-[9px] bg-(--b-surface) text-brand-burgundy">
                <Icon className="size-[22px]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-base leading-tight font-normal">{method.name}</span>
                <span className="mt-1 block text-sm leading-tight font-light text-(--b-text-soft)">
                  {cash ? L.cashHint : L.electronicHint}
                </span>
              </span>
            </ChoiceCard>
          )
        })}
      </div>
      {electronicOnly ? (
        <Notice tone="orange" className="mt-4">
          {orderType === "shipping" ? L.shippingNote : L.eventNote}
        </Notice>
      ) : (
        selected?.type === "electronic" && (
          <Notice tone="olive" className="mt-4">
            {L.electronicNote}
          </Notice>
        )
      )}
      {electronic && <CardDetails form={cardForm} />}
      <ContinueButton />
    </form>
  )
}
