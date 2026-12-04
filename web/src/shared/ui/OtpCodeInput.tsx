/**
 * @component OtpCodeInput
 * @module shared/ui
 * @purpose The 6 Figma OTP boxes (equal widths ≈67, 40px high, radius 12, --b-stroke border, gap 8), typed LTR.
 * @data Controlled: value / onChange; onComplete fires when the 6th digit is typed.
 * @rules Never disabled (disabling drops focus). Digits Light 16 --b-text-subtle.
 *        The active box grows a little (scale 1.05) and borders cross-fade; still under reduced motion.
 * @uses InputOTP (ui, input-otp)
 * @used-by auth (register, recovery), account PhoneDialog
 * @spec Figma Auth/OTP, Auth/استعادة كلمة المرور · swagger OtpVerifyRequest.code (^\d{6}$)
 */
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

type OtpCodeInputProps = {
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  invalid?: boolean
}

export function OtpCodeInput({ value, onChange, onComplete, invalid }: OtpCodeInputProps) {
  return (
    <div dir="ltr">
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
        aria-label="رمز التحقق"
        containerClassName="w-full"
      >
        <InputOTPGroup className="w-full gap-2 has-aria-invalid:ring-0">
          {Array.from({ length: 6 }, (_, i) => (
            <InputOTPSlot
              key={i}
              index={i}
              aria-invalid={invalid || undefined}
              className="h-10 w-auto min-w-0 flex-1 rounded-[12px] transition-[color,border-color,scale] duration-150 data-[active=true]:scale-105 motion-reduce:transition-none motion-reduce:data-[active=true]:scale-100 border border-(--b-stroke) text-base font-light text-(--b-text-subtle) first:rounded-[12px] first:border last:rounded-[12px] aria-invalid:border-brand-burgundy data-[active=true]:border-brand-orange data-[active=true]:ring-0"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  )
}
