/**
 * @component OtpCodeInput
 * @feature auth
 * @purpose The 6 Figma OTP digit boxes (40×50, radius 8, sand border, --b-otp-cell fill, gap 6), typed LTR.
 * @data Controlled: value / onChange; onComplete fires when the 6th digit is typed.
 * @rules Never disabled (disabling drops focus). Digits in Cocon Next Arabic (Figma Frutiger not available, ف7).
 * @uses InputOTP (ui, input-otp)
 * @used-by OtpDialog, ForgotPasswordPage (code step)
 * @spec Figma auth/pop up + فورغيت باسوورد (رمز التحقق) · swagger OtpVerifyRequest.code (^\d{6}$)
 */
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { cn } from "@/lib/utils"
import { AUTH_LABELS } from "../labels"

type OtpCodeInputProps = {
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  invalid?: boolean
  className?: string
}

export function OtpCodeInput({ value, onChange, onComplete, invalid, className }: OtpCodeInputProps) {
  return (
    <div dir="ltr" className={cn("flex justify-center", className)}>
      <InputOTP
        maxLength={6}
        value={value}
        onChange={(next) => {
          onChange(next)
          if (next.length === 6) onComplete?.(next)
        }}
        inputMode="numeric"
        pattern="^\d*$"
        autoFocus
        aria-label={AUTH_LABELS.otp.codeLabel}
      >
        <InputOTPGroup className="gap-1.5">
          {Array.from({ length: 6 }, (_, i) => (
            <InputOTPSlot
              key={i}
              index={i}
              aria-invalid={invalid || undefined}
              className="h-[50px] w-10 rounded-[8px] border border-brand-sand bg-(--b-otp-cell) text-2xl font-normal text-brand-ink first:rounded-[8px] first:border last:rounded-[8px] data-[active=true]:border-brand-orange data-[active=true]:ring-0 aria-invalid:border-brand-burgundy"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  )
}
