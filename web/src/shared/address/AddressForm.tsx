/**
 * @component AddressForm, ZoneSentence
 * @module shared/address
 * @purpose Adds or edits a saved address (swagger AddressInput).
 * @rules Sends exactly the Swagger AddressInput: delivery_zone_id, city (1–100), street (1–255), phone (6–20, +963…),
 *        access_details (optional, ≤1000, omitted when empty), is_default.
 *        Figma's «اسم العنوان» and «حفظ العنوان واستخدامه لاحقاً» are left out: the API has no name field and every saved
 *        address is kept (ك1, ك2). 422 details go under their field; 409 ADDRESS_LIMIT_REACHED is a general message.
 *        - A new address starts with the account's phone, which the customer may keep or change.
 *        - What is typed survives a refresh (useFormDraft) until it is saved or cancelled.
 * @used-by checkout AddressStep, account AddressDialog
 * @spec swagger AddressInput · Figma «إضافة عنوان»
 */
import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { toApiError } from "@/shared/api"
import { formatMoney } from "@/shared/lib/format"
import { useAuth } from "@/shared/auth"
import { toApiPhone, toLocalPhone } from "@/shared/lib/phone"
import { useFormDraft } from "@/shared/lib/useFormDraft"
import type { Address, DeliveryZone } from "@/shared/types/api"
import { FormAlert, SubmitButton } from "@/shared/ui/feedback"
import { Field, PhoneField, SelectField, TextArea, TextField } from "@/shared/ui/form"
import { Notice } from "@/shared/ui/Notice"
import { useSaveAddress } from "./hooks"
import { ADDRESS_LABELS as L, addressSchema, type AddressValues } from "./lib"

const FIELDS = ["delivery_zone_id", "city", "street", "phone", "access_details", "is_default"] as const

type AddressFormProps = {
  zones: DeliveryZone[]
  address?: Address
  submitLabel: string
  cancelLabel: string
  onCancel: () => void
  onSaved: (address: Address) => void
}

export function AddressForm({ zones, address, submitLabel, cancelLabel, onCancel, onSaved }: AddressFormProps) {
  const save = useSaveAddress()
  const { user } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      delivery_zone_id: address ? String(address.delivery_zone_id) : "",
      city: address?.city ?? "",
      street: address?.street ?? "",
      phone: toLocalPhone(address ? address.phone : user?.phone),
      access_details: address?.access_details ?? "",
      is_default: address?.is_default ?? false,
    },
  })
  const { register, handleSubmit, setError, control, formState } = form
  const forgetDraft = useFormDraft(address ? `address.${address.id}` : "address.new", form, { fields: ["delivery_zone_id", "is_default"] })
  const { errors, isSubmitting } = formState
  const zoneId = useWatch({ control, name: "delivery_zone_id" })
  const zone = zones.find((z) => String(z.id) === zoneId)

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const saved = await save.mutateAsync({
        id: address?.id,
        body: {
          ...values,
          phone: toApiPhone(values.phone),
          access_details: values.access_details || undefined,
        },
      })
      forgetDraft()
      onSaved(saved)
    } catch (err) {
      const e = toApiError(err)
      const fields = e.details.flatMap((d) => FIELDS.filter((f) => f === d.field))
      fields.forEach((f) => setError(f, { message: L.invalid }))
      if (e.isValidation && e.details.length === 0) {
        setError("delivery_zone_id", { message: L.zoneRefused }) // the backend sends no details for an inactive zone
      } else if (fields.length === 0) {
        setFormError(e.code === "ADDRESS_LIMIT_REACHED" ? L.limit : /[؀-ۿ]/.test(e.message) ? e.message : L.error)
      }
    }
  })

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Field label={L.city} error={errors.city?.message}>
          {(ids) => <TextField {...ids} {...register("city")} />}
        </Field>
        <Field label={L.zone} error={errors.delivery_zone_id?.message}>
          {(ids) => (
            <SelectField {...ids} {...register("delivery_zone_id")}>
              <option value="">{L.select}</option>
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
        <Field label={L.phone} error={errors.phone?.message}>
          {(ids) => <PhoneField {...ids} {...register("phone")} />}
        </Field>
        <Field label={L.access} error={errors.access_details?.message} className="sm:col-span-2">
          {(ids) => <TextArea className="min-h-[76px]" {...ids} {...register("access_details")} />}
        </Field>
      </div>
      <label className="mt-4 flex w-fit cursor-pointer items-center gap-2.5 text-base leading-none font-light">
        <input type="checkbox" className="size-[18px] accent-brand-burgundy" {...register("is_default")} />
        {L.isDefault}
      </label>
      {zone && (
        <Notice tone="olive" className="mt-4">
          <ZoneSentence parts={L.zoneServed(zone.name, formatMoney(zone.fee))} />
        </Notice>
      )}
      {formError && <FormAlert className="mt-4">{formError}</FormAlert>}
      <div className="mt-4 flex flex-wrap gap-3">
        <SubmitButton loading={isSubmitting} className="w-fit px-4">
          {submitLabel}
        </SubmitButton>
        <button
          type="button"
          onClick={() => {
            forgetDraft()
            onCancel()
          }}
          className="h-10 rounded-[10px] px-3 text-base font-light text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {cancelLabel}
        </button>
      </div>
    </form>
  )
}

/** [text, bold text, text] */
export function ZoneSentence({ parts }: { parts: readonly [string, string, string] }) {
  return (
    <>
      {parts[0]}
      <strong className="font-bold">{parts[1]}</strong>
      {parts[2]}
    </>
  )
}
