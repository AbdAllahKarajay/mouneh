/**
 * @component AddressForm
 * @feature checkout
 * @purpose «إضافة عنوان توصيل» inside step 1: saves the address to the account, then uses it.
 * @rules Fields = swagger AddressInput. Figma's «اسم العنوان» and «حفظ العنوان واستخدامه لاحقاً» are left out: the API has no
 *        name field, and an order needs a saved address_id, so saving is not optional (ك1, ك2).
 *        422 details go under their field; 409 ADDRESS_LIMIT_REACHED is a general message.
 * @data POST /me/addresses, zones from the parent
 * @used-by AddressStep
 * @spec swagger AddressInput · Figma «إضافة عنوان»
 */
import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { toApiError } from "@/shared/api"
import { formatMoney } from "@/shared/lib/format"
import { toApiPhone } from "@/shared/lib/phone"
import type { Address, DeliveryZone } from "@/shared/types/api"
import { FormAlert, SubmitButton } from "@/shared/ui/feedback"
import { Field, PhoneField, SelectField, TextField } from "@/shared/ui/form"
import { Notice } from "../components/StepCard"
import { useAddAddress } from "../hooks/queries"
import { CHECKOUT_LABELS } from "../labels"
import { checkoutErrorMessage } from "../lib/checkout-errors"
import { addressSchema, type AddressValues } from "../schemas"
import { ZoneSentence } from "./AddressStep"

const L = CHECKOUT_LABELS.address
const FIELDS = ["delivery_zone_id", "city", "street", "phone", "access_details"] as const

type AddressFormProps = { zones: DeliveryZone[]; onCancel: () => void; onSaved: (address: Address) => void }

export function AddressForm({ zones, onCancel, onSaved }: AddressFormProps) {
  const addAddress = useAddAddress()
  const [formError, setFormError] = useState<string | null>(null)
  const { register, handleSubmit, setError, control, formState } = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { delivery_zone_id: "", city: "", street: "", phone: "", access_details: "" },
  })
  const { errors, isSubmitting } = formState
  const zoneId = useWatch({ control, name: "delivery_zone_id" })
  const zone = zones.find((z) => String(z.id) === zoneId)

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const address = await addAddress.mutateAsync({
        ...values,
        phone: toApiPhone(values.phone),
        access_details: values.access_details || undefined,
        is_default: false,
      })
      onSaved(address)
    } catch (err) {
      const fields = toApiError(err).details.flatMap((d) => FIELDS.filter((f) => f === d.field))
      fields.forEach((f) => setError(f, { message: CHECKOUT_LABELS.errors.invalid }))
      if (fields.length === 0) setFormError(checkoutErrorMessage(err))
    }
  })

  return (
    <form noValidate onSubmit={(event) => void submit(event)} aria-label={L.addTitle}>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Field label={L.city} error={errors.city?.message}>
          {(ids) => <TextField {...ids} {...register("city")} />}
        </Field>
        <Field label={L.zone} error={errors.delivery_zone_id?.message}>
          {(ids) => (
            <SelectField {...ids} {...register("delivery_zone_id")}>
              <option value="">{CHECKOUT_LABELS.select}</option>
              {zones.map((z) => (
                <option key={z.id} value={String(z.id)}>
                  {z.name}
                </option>
              ))}
            </SelectField>
          )}
        </Field>
        <Field label={L.street} error={errors.street?.message}>
          {(ids) => <TextField {...ids} {...register("street")} />}
        </Field>
        <Field label={L.access} error={errors.access_details?.message}>
          {(ids) => <TextField {...ids} {...register("access_details")} />}
        </Field>
        <Field label={L.phone} error={errors.phone?.message}>
          {(ids) => <PhoneField {...ids} {...register("phone")} />}
        </Field>
      </div>
      {zone && (
        <Notice tone="olive" className="mt-4">
          <ZoneSentence parts={L.zoneServed(zone.name, formatMoney(zone.fee))} />
        </Notice>
      )}
      {formError && <FormAlert className="mt-4">{formError}</FormAlert>}
      <div className="mt-4 flex flex-wrap gap-3">
        <SubmitButton loading={isSubmitting} className="w-fit px-4">
          {L.save}
        </SubmitButton>
        <button
          type="button"
          onClick={onCancel}
          className="h-10 rounded-[10px] px-3 text-base font-light text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {L.back}
        </button>
      </div>
    </form>
  )
}
