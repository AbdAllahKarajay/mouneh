/**
 * @component CheckoutFlow
 * @feature checkout
 * @purpose One unified checkout (stepper + 5 accordion steps + summary) whose fields depend on the cart's order type.
 * @data useCheckout (state, preview, order), reference queries for fee labels
 * @rules regular = address → slot → gift → payment → review · shipping = recipient → send date → gift → payment → review ·
 *        event = event info → date/time → (no gift) → payment → review. When `placed`, every step shows as done.
 *        Contract 3.6.0: the delivery texts show the full address (fixed place + typed detail); the gift of a regular order
 *        gets the address picked in step 1 (its zone and the start of its address).
 *        Motion: an opened step rises in, or drops in after «تعديل» (useWentBack); the scroll to it is instant under
 *        reduced motion.
 *        Electronic payment: the card from PaymentStep is kept in this component's state only (never sent, never
 *        stored). After a reload it is gone, so the review step asks for it again before «تأكيد الطلب».
 * @used-by CheckoutPage
 * @spec concept §5 · Figma «إتمام الطلب (عادي + مجدول)»، «إتمام طلب شحن»، «إتمام طلب مناسبة»
 */
import { useEffect, useRef, useState, type ReactNode } from "react"
import type { CartItem } from "@/shared/cart"
import { formatDay, formatFullDate, formatMoney, formatPeriod, formatTime } from "@/shared/lib/format"
import type { Order, OrderType } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { QueryGate } from "@/shared/ui/QueryGate"
import { useAddresses, useZones } from "@/shared/address/hooks"
import { useCartStore } from "@/shared/cart/cart-store"
import { withPlace, zoneOf } from "@/shared/address/lib"
import { Skeleton, SkeletonScreen } from "@/shared/ui/Skeleton"
import { useAvailability, useCountries } from "../hooks/queries"
import { useCheckout } from "../hooks/useCheckout"
import { CHECKOUT_LABELS as L, EVENT_TYPE_LABELS, STEP_TITLES } from "../labels"
import { GIFT_ALLOWED, longestLeadDays, type CheckoutDraft } from "../lib/checkout-request"
import { AddressStep } from "../steps/AddressStep"
import { EventDateStep, EventInfoStep } from "../steps/EventSteps"
import { GiftStep } from "../steps/GiftStep"
import { PaymentStep } from "../steps/PaymentStep"
import type { CardValues } from "../schemas"
import { ReviewStep } from "../steps/ReviewStep"
import { ScheduleStep } from "../steps/ScheduleStep"
import { ShippingDateStep, ShippingInfoStep } from "../steps/ShippingSteps"
import { CheckoutPopups } from "./CheckoutPopups"
import { CheckoutStepper } from "./CheckoutStepper"
import { CheckoutSummary } from "./CheckoutSummary"
import { StepCard } from "./StepCard"

type CheckoutFlowProps = {
  orderType: OrderType
  items: CartItem[]
  placed: boolean
  onPlaced: (order: Order, draft: CheckoutDraft) => void
}

export function CheckoutFlow({ orderType, items, placed, onPlaced }: CheckoutFlowProps) {
  const checkout = useCheckout({ orderType, items, onPlaced })
  const { draft, step, preview, busy, scheduling } = checkout
  const zones = useZones()
  const countries = useCountries(orderType === "shipping")
  const availability = useAvailability(items.map((i) => i.productId), orderType !== "shipping" && items.length > 0)
  const addresses = useAddresses(orderType === "regular")
  const [addingAddress, setAddingAddress] = useState(false)
  const [card, setCard] = useState<CardValues | null>(null)
  const leadTime = longestLeadDays(items)
  const openCard = useOpenStepScroll(step)
  const back = useWentBack(step)

  const findZone = (id?: string) => zones.data?.find((z) => String(z.id) === id)
  const country = countries.data?.find((c) => String(c.id) === draft.shippingInfo?.shipping_country_id)
  const address = draft.address ?? addresses.data?.find((a) => a.is_default) ?? addresses.data?.at(0) ?? null
  const addressZone = address ? zoneOf(address, zones.data) : undefined
  const giftZone = orderType === "regular" ? findZone(draft.gift?.recipient_delivery_zone_id) : undefined
  const eventZone = findZone(draft.eventInfo?.delivery_zone_id)
  const place = { regular: giftZone ?? addressZone, shipping: country, event: eventZone }[orderType]
  const { gift, shippingInfo, shippingDate, eventInfo, eventDate, paymentMethod } = draft

  const slot = preview?.delivery_date
    ? [formatDay(preview.delivery_date), preview.delivery_period && formatPeriod(preview.delivery_period)].filter(Boolean).join(" · ")
    : draft.schedule
      ? `${formatDay(draft.schedule.date)} · ${formatPeriod(draft.schedule.period)}`
      : L.schedule.earliest

  const deliveryText = {
    regular: gift
      ? [gift.recipient_name, withPlace(gift.address_place, gift.recipient_address)].filter(Boolean).join(" · ")
      : [addressZone?.name, address?.city, address?.street].filter(Boolean).join(" · "),
    shipping: shippingInfo ? withPlace(shippingInfo.address_place, shippingInfo.recipient_address) : "",
    event: eventInfo ? withPlace(eventInfo.address_place, eventInfo.event_address) : "",
  }[orderType]
  const dateText = {
    regular: slot,
    shipping: shippingDate ? formatFullDate(shippingDate.preferred_send_date) : "",
    event: eventDate ? `${formatFullDate(eventDate.event_date)} · ${formatTime(eventDate.event_time)}` : "",
  }[orderType]
  const giftText = gift ? `${gift.recipient_name || shippingInfo?.recipient_name || ""} · ${gift.wrapping_type}` : L.gift.none
  const paymentText = paymentMethod?.type === "cash_on_delivery" ? L.payment.cash : L.payment.electronic

  const summaries = [
    {
      regular: [addressZone?.name, address?.street, addressZone && formatMoney(addressZone.fee)].filter(Boolean).join(" · "),
      shipping: [shippingInfo?.recipient_name, shippingInfo?.recipient_city, country?.name].filter(Boolean).join(" · "),
      event: eventInfo
        ? [EVENT_TYPE_LABELS[eventInfo.event_type], L.event.guestsValue(Number(eventInfo.guests_count)), eventZone?.name].filter(Boolean).join(" · ")
        : "",
    }[orderType],
    dateText,
    gift ? L.gift.giftFor(gift.recipient_name || shippingInfo?.recipient_name || "") : L.gift.none,
    paymentText,
    "",
  ]

  const extraRows: { label: string; value: string }[] = []
  if (draft.schedule && step > 2 && orderType === "regular") extraRows.push({ label: L.summary.schedule, value: slot })
  if (gift) extraRows.push({ label: L.summary.wrapping, value: gift.wrapping_type })
  if (step === 5 && paymentMethod?.type === "cash_on_delivery") extraRows.push({ label: L.summary.payment, value: L.summary.cashUnpaid })

  const reviewRows = [
    { label: L.review.delivery, value: deliveryText },
    { label: L.review.schedule, value: dateText },
    ...(gift ? [{ label: L.review.gift, value: giftText }] : []),
    { label: L.review.payment, value: paymentText },
  ]

  function stepBody(number: number): ReactNode {
    if (number === 3) {
      return (
        <GiftStep
          value={gift}
          address={orderType === "regular" ? address : null}
          shippingRecipient={
            orderType === "shipping"
              ? `${shippingInfo?.recipient_name} · ${[shippingInfo?.recipient_city, country?.name].filter(Boolean).join("، ")}`
              : null
          }
          busy={busy}
          onSubmit={(value) => void checkout.submitStep(3, { gift: value })}
        />
      )
    }
    if (number === 4) {
      return (
        <PaymentStep
          orderType={orderType}
          value={paymentMethod}
          card={card}
          onSubmit={(value, nextCard) => {
            setCard(nextCard)
            void checkout.submitStep(4, { paymentMethod: value })
          }}
        />
      )
    }
    if (number === 5) {
      const cardMissing = paymentMethod?.type === "electronic" && !card
      return <ReviewStep rows={reviewRows} total={preview?.total_amount ?? 0} busy={busy} canConfirm={checkout.canConfirm && !cardMissing}
        onCardMissing={cardMissing ? () => checkout.edit(4) : undefined} notes={draft.customerNotes}
        onNotesChange={(customerNotes) => checkout.setDraft({ customerNotes })} onConfirm={() => void checkout.confirm()} />
    }
    if (orderType === "regular") {
      return number === 1 ? (
        <AddressStep
          selected={address}
          adding={addingAddress}
          onAddingChange={setAddingAddress}
          onSelect={(value) => checkout.setDraft({ address: value })}
          onSubmit={(value) => void checkout.submitStep(1, { address: value })}
        />
      ) : (
        <QueryGate
          queries={[availability]}
          skeleton={
            <SkeletonScreen className="flex flex-col gap-4">
              <Skeleton className="h-[60px] rounded-[16px]" />
              <div className="flex gap-2.5 overflow-hidden">
                {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[76px] w-[68px] shrink-0 rounded-[14px]" />)}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-12 rounded-[12px]" />)}
              </div>
            </SkeletonScreen>
          }
        >
          {() => availability.data && (
            <ScheduleStep
              items={items}
              scheduling={scheduling}
              availability={availability.data}
              value={draft.schedule}
              busy={busy}
              onSubmit={(value) => void checkout.submitStep(2, { schedule: value })}
            />
          )}
        </QueryGate>
      )
    }
    if (orderType === "shipping") {
      return number === 1 ? (
        <ShippingInfoStep
          value={shippingInfo}
          onCountry={(id) => {
            useCartStore.getState().setShippingCountry(id)
            checkout.setDraft({ shippingInfo: { ...(shippingInfo ?? EMPTY_SHIPPING), shipping_country_id: id } })
          }}
          onSubmit={(value) => void checkout.submitStep(1, { shippingInfo: value })}
        />
      ) : (
        <ShippingDateStep value={shippingDate} busy={busy} onSubmit={(value) => void checkout.submitStep(2, { shippingDate: value })} />
      )
    }
    return number === 1 ? (
      <EventInfoStep
        value={eventInfo}
        onZone={(id) => checkout.setDraft({ eventInfo: { ...(eventInfo ?? EMPTY_EVENT), delivery_zone_id: id } })}
        onSubmit={(value) => void checkout.submitStep(1, { eventInfo: value })}
      />
    ) : (
      <EventDateStep
        value={eventDate}
        minDate={availability.data?.min_date}
        leadTime={leadTime}
        busy={busy}
        onTooEarly={checkout.showDatePopup}
        onSubmit={(value) => void checkout.submitStep(2, { eventDate: value })}
      />
    )
  }

  const titles = STEP_TITLES[orderType]
  const openTitle = (number: number) =>
    number === 1 && addingAddress
      ? L.address.addTitle
      : number === 2 && orderType === "regular" && scheduling === "required"
        ? L.schedule.requiredTitle
        : titles.open[number - 1]
  const noGift = !GIFT_ALLOWED[orderType]

  return (
    <>
      <CheckoutStepper current={placed ? 6 : step} />
      <div className="mt-8 grid items-start gap-x-7 gap-y-6 lg:mt-[33px] lg:grid-cols-[minmax(0,891fr)_minmax(0,409fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          {[1, 2, 3, 4, 5].map((number) => {
            const state = placed || number < step ? "done" : number === step ? "open" : "locked"
            return (
              <div key={number} ref={state === "open" ? openCard : undefined} className="scroll-mt-28">
                <StepCard
                  number={number}
                  title={number === 5 && placed ? titles.open[4] : titles.closed[number - 1]}
                  openTitle={openTitle(number)}
                  state={state}
                  summary={summaries[number - 1]}
                  fixedNote={number === 3 && noGift && state === "done" ? L.event.noGift : undefined}
                  onEdit={placed ? undefined : () => checkout.edit(number)}
                  back={back}
                >
                  {checkout.error && <FormAlert className="mb-4">{checkout.error}</FormAlert>}
                  {state === "open" && stepBody(number)}
                </StepCard>
              </div>
            )
          })}
        </div>
        <CheckoutSummary
          items={items}
          preview={preview}
          fee={{ place: place?.name, amount: place?.fee ?? null }}
          extraRows={extraRows}
        />
      </div>
      <CheckoutPopups checkout={checkout} minDate={availability.data?.min_date} leadTime={leadTime} />
    </>
  )
}

const EMPTY_SHIPPING = {
  shipping_country_id: "",
  shipping_city_id: "",
  recipient_city: "",
  address_place: "",
  recipient_name: "",
  recipient_phone: "",
  recipient_address: "",
}

const EMPTY_EVENT = {
  event_type: "other" as const,
  guests_count: "",
  contact_phone: "",
  city_id: "",
  delivery_zone_id: "",
  event_address: "",
  address_place: "",
  special_notes: "",
}

/** Brings the newly opened step under the sticky header (not on first render). */
function useOpenStepScroll(step: number) {
  const card = useRef<HTMLDivElement>(null)
  const last = useRef(step)
  useEffect(() => {
    if (last.current === step) return
    last.current = step
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    card.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" })
  }, [step])
  return card
}

/** True when the open step moved back (an edit), so it enters from above; false when moving forward. */
function useWentBack(step: number) {
  const [state, setState] = useState({ step, back: false })
  if (state.step !== step) setState({ step, back: step < state.step })
  return state.back
}
