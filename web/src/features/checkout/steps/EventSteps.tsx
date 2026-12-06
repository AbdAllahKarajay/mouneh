/**
 * @component EventInfoStep, EventDateStep
 * @feature checkout
 * @purpose Event order: step 1 type / guests / phone / zone + address / notes, step 2 event date and time.
 * @rules - Motion: event types arrive one by one (m-cascade); the picked one settles in softly (m-select).
 *        - Figma has one «عنوان وموقع المناسبة (منطقة خدمة)» field; the API needs delivery_zone_id + event_address (ك5).
 *          Contract 3.6.0: city → zone (CityZoneFields, the zone cleared when the city changes; only the zone id is sent),
 *          then the address, whose start is the picked zone, fixed (PrefixedField); the rest is typed.
 *        - Guests: only digits can be typed (Arabic digits become Latin, no leading 0, 6 digits at most); the schema still
 *          asks a whole number of 1 or more.
 *        - A date before the earliest one (longest lead time) opens the designed «الموعد غير متاح» popup.
 *        - Event selections survive a refresh. Contact details and notes stay in memory.
 * @data GET /cities, GET /delivery-zones?city_id=, GET /delivery/availability (min_date)
 * @used-by CheckoutFlow
 * @spec concept §5-ج, §8 · swagger EventDetailInput · Figma «إتمام طلب مناسبة»
 */
import { zodResolver } from "@hookform/resolvers/zod"
import { useCheckoutFormDraft } from "../lib/checkout-draft"
import { useForm, useWatch } from "react-hook-form"
import { formatDay, today } from "@/shared/lib/format"
import type { EventType } from "@/shared/types/api"
import { Field, PhoneField, PrefixedField, TextField } from "@/shared/ui/form"
import { Notice } from "@/shared/ui/Notice"
import { ContinueButton } from "../components/StepCard"
import { CityZoneFields } from "@/shared/address/CityZoneFields"
import { cardDigits } from "../lib/card"
import { useCityZones } from "@/shared/address/hooks"
import { zoneLabel } from "@/shared/address/lib"
import { CHECKOUT_LABELS, EVENT_TYPE_LABELS, leadDays } from "../labels"
import { eventDateSchema, eventInfoSchema, type EventDateValues, type EventInfoValues } from "../schemas"

const L = CHECKOUT_LABELS.event

type InfoProps = {
  value: EventInfoValues | null
  onZone: (zoneId: string) => void
  onSubmit: (values: EventInfoValues) => void
}

export function EventInfoStep({ value, onZone, onSubmit }: InfoProps) {
  const infoForm = useForm<EventInfoValues>({
    resolver: zodResolver(eventInfoSchema),
    defaultValues: value ?? {
      guests_count: "",
      contact_phone: "",
      city_id: "",
      delivery_zone_id: "",
      event_address: "",
      address_place: "",
      special_notes: "",
    },
  })
  const { register, handleSubmit, setValue, control, formState } = infoForm
  useCheckoutFormDraft("event-info", infoForm, ["event_type", "guests_count", "city_id", "delivery_zone_id"])
  const { errors } = formState
  const cityId = useWatch({ control, name: "city_id" })
  const zoneId = useWatch({ control, name: "delivery_zone_id" })
  const zone = useCityZones(cityId).data?.find((z) => String(z.id) === zoneId)
  const place = zone ? zoneLabel(zone.name) : ""
  const submit = handleSubmit((values) => onSubmit({ ...values, address_place: place }))
  const guests = register("guests_count")
  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <fieldset aria-describedby={errors.event_type ? "event-type-error" : undefined}>
        <legend className="text-lg leading-[22px] font-normal">{L.type}</legend>
        <div className="m-cascade mt-3 flex flex-wrap gap-2.5">
          {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map((type) => (
            <label
              key={type}
              className="m-select flex h-[45px] cursor-pointer items-center rounded-full border border-(--b-stroke) bg-(--b-field) px-[18px] text-base leading-none font-light transition-colors has-checked:border-brand-burgundy has-checked:bg-brand-burgundy has-checked:text-brand-cream has-focus-visible:ring-2 has-focus-visible:ring-brand-orange"
            >
              <input type="radio" value={type} className="sr-only" {...register("event_type")} />
              {EVENT_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
        {errors.event_type && (
          <p id="event-type-error" role="alert" className="mt-2 text-sm leading-tight font-light text-brand-burgundy">
            {errors.event_type.message}
          </p>
        )}
      </fieldset>
      <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Field label={L.guests} error={errors.guests_count?.message}>
          {(ids) => (
            <TextField
              inputMode="numeric"
              autoComplete="off"
              {...ids}
              {...guests}
              onChange={(event) => {
                event.target.value = cardDigits(event.target.value, 6).replace(/^0+/, "")
                return guests.onChange(event)
              }}
            />
          )}
        </Field>
        <Field label={L.phone} error={errors.contact_phone?.message}>
          {(ids) => <PhoneField {...ids} {...register("contact_phone")} />}
        </Field>
        <CityZoneFields
          showFee
          cityId={cityId}
          city={register("city_id", {
            onChange: () => {
              setValue("delivery_zone_id", "")
              onZone("")
            },
          })}
          zone={register("delivery_zone_id", { onChange: (e) => onZone(e.target.value) })}
          cityError={errors.city_id?.message}
          zoneError={errors.delivery_zone_id?.message}
          zoneLabel={L.zone}
        />
        <Field label={L.address} error={errors.event_address?.message} className="sm:col-span-2">
          {(ids) => <PrefixedField prefix={place} emptyPrefix={L.placeFirst} placeholder={L.addressDetail} {...ids} {...register("event_address")} />}
        </Field>
        <Field label={L.notes} error={errors.special_notes?.message} className="sm:col-span-2">
          {(ids) => <TextField {...ids} {...register("special_notes")} />}
        </Field>
      </div>
      <ContinueButton />
    </form>
  )
}

type DateProps = {
  value: EventDateValues | null
  /** Earliest allowed date from the API; undefined while loading (the server still checks). */
  minDate: string | undefined
  leadTime: number
  busy: boolean
  onTooEarly: () => void
  onSubmit: (values: EventDateValues) => void
}

export function EventDateStep({ value, minDate, leadTime, busy, onTooEarly, onSubmit }: DateProps) {
  const dateForm = useForm<EventDateValues>({
    resolver: zodResolver(eventDateSchema),
    defaultValues: value ?? { event_date: "", event_time: "" },
  })
  const { register, handleSubmit, formState } = dateForm
  useCheckoutFormDraft("event-date", dateForm, ["event_date", "event_time"])
  const { errors } = formState
  const submit = handleSubmit((values) => (minDate && values.event_date < minDate ? onTooEarly() : onSubmit(values)))
  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Field label={L.date} error={errors.event_date?.message}>
          {(ids) => <TextField type="date" min={today()} {...ids} {...register("event_date")} />}
        </Field>
        <Field label={L.time} error={errors.event_time?.message}>
          {(ids) => <TextField type="time" {...ids} {...register("event_time")} />}
        </Field>
      </div>
      {minDate && (
        <Notice tone="sand" className="mt-4">
          {L.leadHint(leadDays(leadTime), formatDay(minDate))}
        </Notice>
      )}
      <ContinueButton loading={busy} />
    </form>
  )
}
