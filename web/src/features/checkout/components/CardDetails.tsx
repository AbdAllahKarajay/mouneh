/**
 * @component CardDetails
 * @feature checkout
 * @purpose «بيانات البطاقة» under the electronic payment choice: cardholder, card number, expiry, CVV.
 * @rules - Same look as the subscription payment screen (features/subscriptions/components/SubscriptionCardDetails,
 *          Part A), copied here so A's file stays untouched. Hex values swapped for the B tokens.
 *        - Wired to the PaymentStep form (react-hook-form + cardSchema). The values stay in the browser: they are
 *          never sent to the backend, never saved to the draft or storage.
 *        - Light checks only (the card is not real, Farah 2026-12-05): name required, card number 16 digits (no Luhn),
 *          expiry picked, CVV 3–4 digits. Card number: digits only, a space every 4 while typing. CVV: digits only, hidden.
 *        - Expiry: month / year picker as in the subscription screen (past months disabled), stored as "MM/YY".
 *        - Errors under each field (role=alert, rise in like the other checkout fields).
 * @used-by PaymentStep
 * @spec Figma «الاشتراكات · الدفع الإلكتروني» (بيانات البطاقة)
 */
import "@/shared/styles/b-tokens.css"
import "@/shared/styles/motion.css"
import { useId, useState, type ReactNode } from "react"
import { CalendarDays, Database } from "lucide-react"
import { Popover } from "radix-ui"
import { Controller, type UseFormReturn } from "react-hook-form"
import { cn } from "@/lib/utils"
import { CHECKOUT_LABELS } from "../labels"
import { cardDigits, formatCardNumber } from "../lib/card"
import type { CardValues } from "../schemas"

const L = CHECKOUT_LABELS.card

const fieldClass =
  "h-[44px] w-full min-w-0 rounded-lg border border-(--b-stroke) bg-brand-paper px-3 pt-3 pb-[11px] font-[family-name:Inter,var(--font-sans)] text-[15px] leading-none font-normal text-brand-ink outline-none placeholder:text-(--b-text-subtle)/70 focus-visible:outline-2 focus-visible:outline-brand-olive aria-invalid:border-brand-burgundy"
const rowClass = "grid gap-2 sm:grid-cols-[minmax(23%,1fr)_minmax(0,556.5px)] sm:items-start sm:gap-4"

const monthFormat = new Intl.DateTimeFormat("ar-SY", { month: "long" })
const months = Array.from({ length: 12 }, (_, index) => monthFormat.format(new Date(2000, index, 1)))

type Ids = { id: string; "aria-invalid": true | undefined; "aria-describedby": string | undefined }

/** Label + control + its error. `row`: label beside the field from sm up, as in the subscription screen. */
function CardField({ label, error, row, children }: { label: string; error?: string; row?: boolean; children: (ids: Ids) => ReactNode }) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={row ? rowClass : "grid min-w-0 gap-2"}>
      <label htmlFor={id} className={cn(row && "sm:pt-3")}>
        {label}
      </label>
      <div className="grid min-w-0 gap-1.5">
        {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? errorId : undefined })}
        {error && (
          <p id={errorId} role="alert" className="m-enter text-sm leading-tight font-light text-brand-burgundy">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

function ExpiryPicker({ ids, value, onChange, onClose }: { ids: Ids; value: string; onChange: (value: string) => void; onClose: () => void }) {
  const today = new Date()
  const currentYear = today.getFullYear()
  const [open, setOpen] = useState(false)
  const [month, shortYear] = value ? value.split("/").map(Number) : []
  const picked = value ? { month: month - 1, year: 2000 + shortYear } : undefined
  const [year, setYear] = useState(picked?.year ?? currentYear)

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setYear(picked?.year ?? currentYear)
        else onClose()
        setOpen(next)
      }}
    >
      <Popover.Trigger
        {...ids}
        type="button"
        dir="ltr"
        className={cn(fieldClass, "flex cursor-pointer items-center justify-between gap-2", !value && "text-(--b-text-subtle)/70")}
      >
        <span>{value ? value.replace("/", " / ") : "MM / YY"}</span>
        <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-brand-burgundy" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          dir="rtl"
          aria-label={L.expiryPick}
          align="end"
          sideOffset={6}
          collisionPadding={16}
          className="z-50 w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-(--b-stroke) bg-brand-paper p-3 font-sans text-sm text-brand-ink shadow-lg"
        >
          <label className="mb-3 flex items-center justify-between gap-3">
            <span>{L.year}</span>
            <select
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
              className="rounded-md border border-(--b-stroke) bg-brand-paper px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-brand-olive"
            >
              {Array.from({ length: 21 }, (_, index) => currentYear + index).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-3 gap-1">
            {months.map((label, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={picked?.year === year && picked.month === index}
                disabled={year === currentYear && index < today.getMonth()}
                onClick={() => {
                  onChange(`${String(index + 1).padStart(2, "0")}/${String(year).slice(-2)}`)
                  setOpen(false)
                }}
                className="min-h-9 cursor-pointer rounded-md px-1 hover:bg-brand-sand focus-visible:outline-2 focus-visible:outline-brand-olive disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-brand-burgundy aria-pressed:text-brand-paper"
              >
                {label}
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export function CardDetails({ form }: { form: UseFormReturn<CardValues> }) {
  const {
    register,
    control,
    formState: { errors },
  } = form
  return (
    <section aria-labelledby="checkout-card-details" className="m-enter mt-6 border-t border-brand-sand pt-6">
      <h3 id="checkout-card-details" className="flex items-center gap-2.5 text-2xl leading-none font-bold text-brand-burgundy">
        <Database aria-hidden="true" className="size-[22px] shrink-0" />
        {L.title}
      </h3>
      <div className="mt-6 grid gap-[18px] text-lg leading-none font-light text-brand-ink">
        <CardField row label={L.holder} error={errors.holder?.message}>
          {(ids) => (
            <input {...ids} {...register("holder")} dir="auto" autoComplete="cc-name" placeholder={L.holderPlaceholder} className={cn(fieldClass, "placeholder:text-start")} />
          )}
        </CardField>
        <Controller
          control={control}
          name="number"
          render={({ field, fieldState }) => (
            <CardField row label={L.number} error={fieldState.error?.message}>
              {(ids) => (
                <input
                  {...ids}
                  ref={field.ref}
                  name={field.name}
                  value={field.value}
                  onBlur={field.onBlur}
                  onChange={(event) => field.onChange(formatCardNumber(event.target.value))}
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="0000 0000 0000 0000"
                  maxLength={19}
                  className={cn(fieldClass, "text-end")}
                />
              )}
            </CardField>
          )}
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-[22px]">
          <Controller
            control={control}
            name="expiry"
            render={({ field, fieldState }) => (
              <CardField label={L.expiry} error={fieldState.error?.message}>
                {(ids) => <ExpiryPicker ids={ids} value={field.value} onChange={field.onChange} onClose={field.onBlur} />}
              </CardField>
            )}
          />
          <Controller
            control={control}
            name="cvv"
            render={({ field, fieldState }) => (
              <CardField label={L.cvv} error={fieldState.error?.message}>
                {(ids) => (
                  <input
                    {...ids}
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(cardDigits(event.target.value, 4))}
                    type="password"
                    dir="ltr"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="CVV"
                    className={fieldClass}
                  />
                )}
              </CardField>
            )}
          />
        </div>
      </div>
    </section>
  )
}
