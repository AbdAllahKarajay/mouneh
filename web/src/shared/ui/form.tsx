/**
 * @component Field, TextField, PrefixedField, PrefixedTextArea, PasswordField, PhoneField, TextArea, SelectField, Switch, RadioDot
 * @module shared/ui
 * @purpose Figma checkout form controls: label (Regular 18) + 52px field (radius 10, 1px --b-stroke, --b-field) + field error.
 * @rules - Uncontrolled, wired with react-hook-form `register` (ref passed as a prop, React 19).
 *        - Focus border brand-orange, invalid border burgundy (not designed; same choice as the auth screens, ف5).
 *        - Switch: olive when on, knob at the end side when on (left in RTL, as drawn in Figma).
 *        - PhoneField only lets a phone number be typed (shared/lib/phone).
 *        - PrefixedField: an address text whose start is fixed (the city and zone, or the country and city, picked above):
 *          it shows inside the field at the inline start and cannot be erased; only what follows is typed. The caller
 *          joins the two when it sends (shared/address withPlace). With no place yet it shows `emptyPrefix`.
 *          PrefixedTextArea: the same on a multi-line field (the place on the first line, then the text).
 *        - PasswordField: the eye at the inline end shows / hides the password (crossed eye while hidden), burgundy, as
 *          in the auth screens; the caller gives the two button labels.
 *        - Motion: field errors rise in; the Switch knob slides (inline end when on, RTL aware); the radio dot grows in.
 * @used-by features/checkout steps, features/account (profile dialogs)
 * @spec Figma «إتمام الطلب» (إضافة عنوان، إرسال كهدية، بيانات الشحن، معلومات المناسبة)
 */
import "@/shared/styles/b-tokens.css"
import "@/shared/styles/motion.css"
import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { ChevronDown, Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { cleanPhoneEvent } from "@/shared/lib/phone-event"

const control =
  "w-full rounded-[10px] border border-(--b-stroke) bg-(--b-field) px-4 text-base font-light text-(--b-text-soft) outline-none transition-colors placeholder:text-(--b-text-subtle)/60 focus:border-brand-orange aria-invalid:border-brand-burgundy disabled:opacity-60"

type FieldIds = { id: string; "aria-invalid": true | undefined; "aria-describedby": string | undefined }

type FieldProps = {
  label: string
  error?: string
  className?: string
  children: (ids: FieldIds) => ReactNode
}

export function Field({ label, error, className, children }: FieldProps) {
  const id = useId()
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={id} className="text-lg leading-[22px] font-normal text-brand-ink">
        {label}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined })}
      {error && (
        <p id={`${id}-error`} role="alert" className="m-enter text-sm leading-tight font-light text-brand-burgundy">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextField({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, "h-[52px]", className)} {...props} />
}

type PrefixedFieldProps = ComponentProps<"input"> & { prefix: string; emptyPrefix?: string }

export function PrefixedField({ prefix, emptyPrefix, className, ...props }: PrefixedFieldProps) {
  const shown = prefix || emptyPrefix
  return (
    <div
      className={cn(
        control,
        "flex h-[52px] items-center gap-2 px-0 ps-4 focus-within:border-brand-orange has-[input[aria-invalid=true]]:border-brand-burgundy",
        className,
      )}
    >
      {shown && (
        <span
          title={shown}
          className={cn(
            "max-w-[55%] shrink-0 truncate border-e border-(--b-stroke) pe-2 text-base font-normal",
            prefix ? "text-brand-burgundy" : "text-(--b-text-subtle)/70",
          )}
        >
          {prefix ? `${prefix}،` : shown}
        </span>
      )}
      <input className="h-full min-w-0 flex-1 bg-transparent pe-4 outline-none placeholder:text-(--b-text-subtle)/60" {...props} />
    </div>
  )
}

type PrefixedTextAreaProps = ComponentProps<"textarea"> & { prefix: string; emptyPrefix?: string }

export function PrefixedTextArea({ prefix, emptyPrefix, className, ...props }: PrefixedTextAreaProps) {
  const shown = prefix || emptyPrefix
  return (
    <div
      className={cn(
        control,
        "flex min-h-[76px] items-start gap-2 px-0 ps-4 pt-3 focus-within:border-brand-orange has-[textarea[aria-invalid=true]]:border-brand-burgundy",
        className,
      )}
    >
      {shown && (
        <span
          title={shown}
          className={cn(
            "max-w-[55%] shrink-0 truncate border-e border-(--b-stroke) pe-2 text-base leading-[22px] font-normal",
            prefix ? "text-brand-burgundy" : "text-(--b-text-subtle)/70",
          )}
        >
          {prefix ? `${prefix}،` : shown}
        </span>
      )}
      <textarea
        className="min-h-[60px] min-w-0 flex-1 resize-y bg-transparent pe-4 pb-2 leading-[22px] outline-none placeholder:text-(--b-text-subtle)/60"
        {...props}
      />
    </div>
  )
}

type PasswordFieldProps = Omit<ComponentProps<"input">, "type"> & { showLabel: string; hideLabel: string }

export function PasswordField({ className, showLabel, hideLabel, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? Eye : EyeOff
  return (
    <div className="relative">
      <TextField type={visible ? "text" : "password"} className={cn("pe-12", className)} {...props} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        className="absolute end-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-brand-burgundy outline-none transition-colors hover:bg-brand-sand/60 focus-visible:ring-2 focus-visible:ring-brand-orange"
      >
        <Icon key={String(visible)} aria-hidden="true" className="m-fade size-[18px]" />
      </button>
    </div>
  )
}

export function PhoneField({ className, onChange, ...props }: ComponentProps<"input">) {
  return (
    <TextField
      type="tel"
      inputMode="tel"
      dir="ltr"
      className={cn("text-end", className)}
      onChange={(event) => {
        cleanPhoneEvent(event)
        onChange?.(event)
      }}
      {...props}
    />
  )
}

export function TextArea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-[100px] resize-y py-3 leading-[22px]", className)} {...props} />
}

export function SelectField({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={cn(control, "h-[52px] appearance-none pe-10", className)} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-(--b-text-subtle)"
      />
    </div>
  )
}

type SwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  label: string
  hint?: string
  className?: string
}

export function Switch({ checked, onChange, disabled, label, hint, className }: SwitchProps) {
  const id = useId()
  return (
    <div className={cn("flex items-center gap-3.5", className)}>
      <button
        type="button"
        role="switch"
        disabled={disabled}
        id={id}
        aria-checked={checked}
        aria-describedby={hint ? `${id}-hint` : undefined}
        aria-labelledby={`${id}-label`}
        onClick={() => onChange(!checked)}
        className={cn(
          "flex h-[30px] w-[54px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand-orange",
          checked ? "bg-brand-olive" : "bg-(--b-stroke)",
        )}
      >
        <span
          className={cn(
            "size-6 rounded-full bg-(--b-surface) shadow-sm transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none",
            checked && "ltr:translate-x-6 rtl:-translate-x-6",
          )}
        />
      </button>
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-lg leading-[22px] font-light text-brand-ink">
          {label}
        </p>
        {hint && (
          <p id={`${id}-hint`} className="mt-1 text-sm leading-snug font-light text-(--b-text-soft)">
            {hint}
          </p>
        )}
      </div>
    </div>
  )
}

/** Visual radio circle driven by a preceding sr-only `peer` input. */
export function RadioDot() {
  return (
    <span
      aria-hidden="true"
      className="grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] border-(--b-stroke) bg-(--b-surface) transition-colors peer-checked:border-brand-burgundy peer-checked:*:scale-100 peer-checked:*:opacity-100"
    >
      <span className="size-3 scale-50 rounded-full bg-brand-burgundy opacity-0 transition-[opacity,transform] duration-200 motion-reduce:transition-none" />
    </span>
  )
}
