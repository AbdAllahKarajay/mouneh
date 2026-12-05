/**
 * @component ShippingInfoStep, ShippingDateStep
 * @feature checkout
 * @purpose Shipping order: step 1 recipient and country, step 2 preferred send date (required) and notes.
 * @rules Countries come from the API with their fee; choosing one updates the fee in the summary.
 *        Checkout can prefill the destination saved by the shipping catalog.
 *        - Recipient phone: "+" and the country code only (the recipient is abroad), «+ ورمز الدولة» as the hint.
 *        - The country and preferred date survive a refresh. Recipient details and notes stay in memory.
 * @data GET /shipping-countries
 * @used-by CheckoutFlow
 * @spec concept §5-ب, §9.2 · swagger ShippingDetailInput · Figma «إتمام طلب شحن»
 */
import { zodResolver } from "@hookform/resolvers/zod"
import { useCheckoutFormDraft } from "../lib/checkout-draft"
import { useForm } from "react-hook-form"
import { formatMoney, today } from "@/shared/lib/format"
import type { ShippingCountry } from "@/shared/types/api"
import { Field, PhoneField, SelectField, TextField } from "@/shared/ui/form"
import { QueryGate } from "@/shared/ui/QueryGate"
import { SkeletonFields } from "@/shared/ui/Skeleton"
import { ContinueButton } from "../components/StepCard"
import { useCountries } from "../hooks/queries"
import { CHECKOUT_LABELS } from "../labels"
import { shippingDateSchema, shippingInfoSchema, type ShippingDateValues, type ShippingInfoValues } from "../schemas"

const L = CHECKOUT_LABELS.shipping

type InfoProps = {
  value: ShippingInfoValues | null
  onCountry: (countryId: string) => void
  onSubmit: (values: ShippingInfoValues) => void
}

export function ShippingInfoStep(props: InfoProps) {
  const countries = useCountries()
  return <QueryGate queries={[countries]} skeleton={<SkeletonFields count={4} />}>{() => <InfoForm {...props} countries={countries.data ?? []} />}</QueryGate>
}

function InfoForm({ value, onCountry, onSubmit, countries }: InfoProps & { countries: ShippingCountry[] }) {
  const infoForm = useForm<ShippingInfoValues>({
    resolver: zodResolver(shippingInfoSchema),
    defaultValues: value ?? {
      shipping_country_id: "",
      recipient_city: "",
      recipient_name: "",
      recipient_phone: "",
      recipient_address: "",
    },
  })
  const { register, handleSubmit, formState } = infoForm
  useCheckoutFormDraft("shipping-info", infoForm, ["shipping_country_id"])
  const { errors } = formState
  return (
    <form noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Field label={L.country} error={errors.shipping_country_id?.message}>
          {(ids) => (
            <SelectField {...ids} {...register("shipping_country_id", { onChange: (e) => onCountry(e.target.value) })}>
              <option value="">{CHECKOUT_LABELS.select}</option>
              {countries.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name} · {formatMoney(c.fee)}
                </option>
              ))}
            </SelectField>
          )}
        </Field>
        <Field label={L.city} error={errors.recipient_city?.message}>
          {(ids) => <TextField {...ids} {...register("recipient_city")} />}
        </Field>
        <Field label={L.name} error={errors.recipient_name?.message}>
          {(ids) => <TextField {...ids} {...register("recipient_name")} />}
        </Field>
        <Field label={L.phone} error={errors.recipient_phone?.message}>
          {(ids) => <PhoneField placeholder={L.phonePlaceholder} {...ids} {...register("recipient_phone")} />}
        </Field>
        <Field label={L.address} error={errors.recipient_address?.message} className="sm:col-span-2">
          {(ids) => <TextField {...ids} {...register("recipient_address")} />}
        </Field>
      </div>
      <ContinueButton />
    </form>
  )
}

type DateProps = { value: ShippingDateValues | null; busy: boolean; onSubmit: (values: ShippingDateValues) => void }

export function ShippingDateStep({ value, busy, onSubmit }: DateProps) {
  const dateForm = useForm<ShippingDateValues>({
    resolver: zodResolver(shippingDateSchema),
    defaultValues: value ?? { preferred_send_date: "", shipping_notes: "" },
  })
  const { register, handleSubmit, formState } = dateForm
  useCheckoutFormDraft("shipping-date", dateForm, ["preferred_send_date"])
  const { errors } = formState
  return (
    <form noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Field label={L.date} error={errors.preferred_send_date?.message}>
          {(ids) => <TextField type="date" min={today()} {...ids} {...register("preferred_send_date")} />}
        </Field>
        <Field label={L.notes} error={errors.shipping_notes?.message}>
          {(ids) => <TextField {...ids} {...register("shipping_notes")} />}
        </Field>
      </div>
      <ContinueButton loading={busy} />
    </form>
  )
}
