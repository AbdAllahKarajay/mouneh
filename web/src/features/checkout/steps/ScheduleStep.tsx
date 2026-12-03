/**
 * @component ScheduleStep
 * @feature checkout
 * @purpose Regular order, step 2: automatic nearest slot, optional scheduling switch, or the mandatory date + period picker.
 * @rules - "required" (a made-to-order item): the switch starts on; off = the backend assigns the nearest slot (follows the
 *          backend, ب2; concept §4 makes the choice mandatory). "optional": the switch; off = nearest slot.
 *          "unavailable": nearest slot only, nothing is sent.
 *        - Only dates returned by the API can be picked; the days before min_date are shown disabled.
 *        - A slot saved with the cart is kept only if it is still available.
 *        - «تبدأ … التحضير» = date − longest lead time (concept §4); the server derives the real prepare_start_date.
 * @data GET /delivery/availability?product_ids
 * @used-by CheckoutFlow
 * @spec concept §4 · Figma «موعد تلقائي»، «موعد اختياري»، «مجدول»
 */
import { useState } from "react"
import { cn } from "@/lib/utils"
import type { CartItem, CartSchedule, CartScheduling } from "@/shared/cart"
import { addDays, dayNumber, formatDay, formatPeriod, monthName, today, weekday } from "@/shared/lib/format"
import type { DeliveryAvailability, Id } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { Switch } from "@/shared/ui/form"
import { Notice } from "@/shared/ui/Notice"
import { QueryGate } from "@/shared/ui/QueryGate"
import { ContinueButton } from "../components/StepCard"
import { useAvailability } from "../hooks/queries"
import { CHECKOUT_LABELS, leadDays } from "../labels"
import { longestLeadDays } from "../lib/checkout-request"

const L = CHECKOUT_LABELS.schedule

type ScheduleStepProps = {
  items: CartItem[]
  scheduling: CartScheduling
  value: CartSchedule | null
  busy: boolean
  onSubmit: (schedule: CartSchedule | null) => void
}

export function ScheduleStep(props: ScheduleStepProps) {
  const availability = useAvailability(props.items.map((i) => i.productId))
  return (
    <QueryGate queries={[availability]}>
      {() => availability.data && <SlotPicker {...props} availability={availability.data} />}
    </QueryGate>
  )
}

function stillAvailable(value: CartSchedule | null, availability: DeliveryAvailability): CartSchedule | null {
  const day = availability.dates.find((d) => d.date === value?.date)
  return day?.periods.some((p) => String(p.id) === String(value?.period.id)) ? value : null
}

type SlotPickerProps = ScheduleStepProps & { availability: DeliveryAvailability }

function SlotPicker({ items, scheduling, value, busy, onSubmit, availability }: SlotPickerProps) {
  const kept = stillAvailable(value, availability)
  const [scheduled, setScheduled] = useState(scheduling === "required" || (scheduling === "optional" && kept !== null))
  const [date, setDate] = useState<string | null>(kept?.date ?? null)
  const [periodId, setPeriodId] = useState<Id | null>(kept ? String(kept.period.id) : null)
  const [error, setError] = useState<string | null>(null)

  const { earliest, dates } = availability
  const lead = longestLeadDays(items)
  const madeToOrder = items.find((i) => i.fulfillmentType === "made_to_order")
  const periods = dates.find((d) => d.date === date)?.periods ?? []
  const period = periods.find((p) => String(p.id) === periodId)
  const hasSlots = scheduled ? dates.length > 0 : Boolean(earliest)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!scheduled) return onSubmit(null)
    if (!date) return setError(L.chooseDate)
    if (!period) return setError(L.choosePeriod)
    setError(null)
    onSubmit({ date, period })
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {scheduling === "required" && madeToOrder && earliest && (
        <Notice tone="orange">
          <RequiredNotice parts={L.requiredNotice(madeToOrder.name, leadDays(lead).replace(/^ \((.*)\)$/, " · $1"), formatDay(earliest.date))} />
        </Notice>
      )}
      {scheduling !== "unavailable" && (
        <Switch
          checked={scheduled}
          onChange={setScheduled}
          label={L.toggle}
          hint={scheduling === "required" ? L.toggleHintMadeToOrder : L.toggleHint}
        />
      )}

      {!scheduled && earliest && (
        <div className="flex min-h-[146px] flex-wrap items-center gap-x-4 gap-y-2 rounded-[16px] border border-brand-olive/25 bg-brand-olive/18 px-7 py-5 text-brand-olive">
          <p className="text-center text-4xl leading-[1.4] font-bold">
            {weekday(earliest.date)}
            <br />
            {dayNumber(earliest.date)}
          </p>
          <div>
            <p className="text-xl leading-tight font-bold">{L.earliest}</p>
            <p className="mt-3 text-base leading-tight font-light">
              {monthName(earliest.date)} · {formatPeriod(earliest.delivery_period)}
            </p>
          </div>
        </div>
      )}

      {scheduled && dates.length > 0 && (
        <>
          <div role="radiogroup" aria-label={L.days} className="-mx-1 flex snap-x gap-2.5 overflow-x-auto [scrollbar-color:var(--b-stroke)_transparent] [scrollbar-width:thin] px-1 pt-0.5 pb-2">
            {daysToShow(availability).map((day) => (
              <DayButton
                key={day}
                day={day}
                selected={day === date}
                disabled={!dates.some((d) => d.date === day)}
                onSelect={() => {
                  setDate(day)
                  setError(null)
                }}
              />
            ))}
          </div>
          {date && (
            <div role="radiogroup" aria-label={L.periods} className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
              {periods.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={String(p.id) === periodId}
                  onClick={() => {
                    setPeriodId(String(p.id))
                    setError(null)
                  }}
                  className="h-10 rounded-[10px] border border-(--b-stroke) bg-(--b-field) text-base leading-none font-normal outline-none focus-visible:ring-2 focus-visible:ring-brand-orange aria-checked:border-brand-burgundy aria-checked:bg-brand-burgundy aria-checked:text-brand-cream"
                >
                  {formatPeriod(p)}
                </button>
              ))}
            </div>
          )}
          {scheduling === "required" && scheduled && date && lead > 0 && (
            <Notice tone="sand">{L.prepStart(items[0].grandma.name, formatDay(addDays(date, -lead)))}</Notice>
          )}
        </>
      )}

      {!hasSlots && <FormAlert>{L.none}</FormAlert>}
      {error && <FormAlert>{error}</FormAlert>}
      {hasSlots && (
        <div className="-mt-4">
          <ContinueButton loading={busy} />
        </div>
      )}
    </form>
  )
}

/** Every day from today to the last offered date, so the unavailable first days appear disabled as in Figma. */
function daysToShow({ dates }: DeliveryAvailability): string[] {
  const last = dates[dates.length - 1].date
  const days: string[] = []
  for (let day = today(); day <= last && days.length < 60; day = addDays(day, 1)) days.push(day)
  return days
}

type DayButtonProps = { day: string; selected: boolean; disabled: boolean; onSelect: () => void }

function DayButton({ day, selected, disabled, onSelect }: DayButtonProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={formatDay(day)}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex h-[104px] w-[calc((100%-60px)/7)] min-w-[88px] shrink-0 snap-start flex-col items-center justify-center gap-2.5 rounded-[14px] border outline-none focus-visible:ring-2 focus-visible:ring-brand-orange",
        selected
          ? "border-brand-burgundy bg-brand-burgundy text-brand-cream"
          : "border-brand-sand bg-(--b-field) text-brand-ink disabled:border-transparent disabled:bg-brand-sand/60 disabled:text-(--b-text-subtle)/60",
      )}
    >
      <span className="text-sm leading-none font-light">{weekday(day)}</span>
      <span className="text-2xl leading-none font-normal">{dayNumber(day)}</span>
      <span className="text-sm leading-none font-light">{monthName(day)}</span>
    </button>
  )
}

function RequiredNotice({ parts }: { parts: readonly [string, string] }) {
  return (
    <>
      <strong className="font-bold">{parts[0]}</strong>
      {parts[1]}
    </>
  )
}
