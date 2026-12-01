/**
 * @component AuthField, TextInput, PasswordInput, PhoneInput
 * @feature auth
 * @purpose The Figma auth form controls: label (Light 24) + 67px input (radius 16, sand border) + field error.
 * @data Uncontrolled inputs wired with react-hook-form `register` (ref passed as a prop, React 19).
 * @rules - Focus border brand-orange; invalid border burgundy (aria-invalid). Values Light 20 in --b-input-text.
 *        - PasswordInput: eye toggle at the end side (left in RTL), Figma crossed-eye when hidden.
 *        - PhoneInput: digits typed LTR; `withDialCode` shows the fixed flag + "+963" prefix (Sign up design).
 * @uses b-tokens.css, lucide Eye/EyeOff
 * @used-by LoginPage, RegisterPage, ForgotPasswordPage (compact card style via boxClassName)
 * @spec Figma auth (Input 655×67, label→input gap 10) · docs/figma-auth-report.md §2
 */
import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { AUTH_LABELS } from "../labels"

const inputBox =
  "h-[67px] w-full rounded-[16px] border-[1.5px] border-brand-sand bg-(--b-surface) transition-colors focus-within:border-brand-orange has-aria-invalid:border-brand-burgundy"
const inputText =
  "text-xl leading-none font-light text-(--b-input-text) outline-none placeholder:text-(--b-text-subtle) disabled:opacity-60"

type FieldProps = {
  label: string
  error?: string
  className?: string
  labelClassName?: string
  children: (ids: { inputId: string; errorId: string }) => ReactNode
}

export function AuthField({ label, error, className, labelClassName, children }: FieldProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <label htmlFor={inputId} className={cn("text-2xl leading-none font-light text-brand-ink", labelClassName)}>
        {label}
      </label>
      {children({ inputId, errorId })}
      {error && (
        <p id={errorId} role="alert" className="text-base leading-none font-light text-brand-burgundy">
          {error}
        </p>
      )}
    </div>
  )
}

/** boxClassName overrides the input box, e.g. the compact 52px card style of the recovery pages. */
type InputProps = ComponentProps<"input"> & { invalid?: boolean; errorId?: string; boxClassName?: string }

export function TextInput({ className, invalid, errorId, boxClassName, ...props }: InputProps) {
  return (
    <div className={cn(inputBox, boxClassName)}>
      <input
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={cn(inputText, "size-full rounded-[16px] bg-transparent px-7", className)}
        {...props}
      />
    </div>
  )
}

export function PasswordInput({ className, invalid, errorId, boxClassName, ...props }: InputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? Eye : EyeOff
  return (
    <div className={cn(inputBox, "relative", boxClassName)}>
      <input
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={cn(inputText, "size-full rounded-[16px] bg-transparent ps-7 pe-[70px]", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? AUTH_LABELS.fields.hidePassword : AUTH_LABELS.fields.showPassword}
        className="absolute end-[23px] top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-brand-burgundy outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
      >
        <Icon className="size-6" />
      </button>
    </div>
  )
}

type PhoneInputProps = InputProps & { withDialCode?: boolean }

export function PhoneInput({ className, invalid, errorId, withDialCode, boxClassName, ...props }: PhoneInputProps) {
  return (
    <div className={cn(inputBox, "flex items-center gap-3 ps-7 pe-7", boxClassName)}>
      {withDialCode && (
        <>
          <span className="flex shrink-0 items-center gap-2">
            <img src="/images/flag-syria.svg" alt={AUTH_LABELS.fields.countryName} className="h-4 w-6 rounded-[2px]" />
            <span dir="ltr" className="text-xl leading-none font-light text-(--b-text-subtle)">
              {AUTH_LABELS.fields.countryCode}
            </span>
          </span>
          <span aria-hidden="true" className="h-[34px] w-px shrink-0 bg-(--b-text-subtle)" />
        </>
      )}
      <input
        type="tel"
        inputMode="tel"
        dir="ltr"
        autoComplete="tel"
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={cn(inputText, "h-full min-w-0 flex-1 bg-transparent text-end", className)}
        {...props}
      />
    </div>
  )
}
