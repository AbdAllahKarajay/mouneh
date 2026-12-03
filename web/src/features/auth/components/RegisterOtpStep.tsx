/**
 * @component RegisterOtpStep
 * @feature auth
 * @purpose Figma "OTP" screen: the 6-digit code after sign-up, how it was sent (OtpDelivery), with resend (replaces the old popup, 2026-12-02).
 * @data Calls onVerify(code) / onResend() supplied by useRegisterFlow; shows their errors.
 * @rules Auto-submits on the 6th digit; the code is cleared on error and on resend; double submits ignored. After 5 wrong tries a new code is needed.
 * @uses AuthShell, OtpDelivery, OtpCodeInput, SubmitButton, FormAlert
 * @used-by RegisterPage
 * @spec Figma Auth/OTP · swagger POST /auth/register/verify-otp, POST /auth/register (resend, ف3)
 */
import { useState, type FormEvent } from "react"
import { cn } from "@/lib/utils"
import { AUTH_LABELS } from "../labels"
import { userMessage } from "../lib/form-errors"
import { otpSchema } from "../schemas"
import { AuthShell } from "./AuthShell"
import { FormAlert, SubmitButton } from "@/shared/ui/feedback"
import { OtpCodeInput } from "@/shared/ui/OtpCodeInput"
import { OtpDelivery } from "@/shared/ui/OtpDelivery"
import { OTP_ERRORS, type useOtp } from "@/shared/auth/useOtp"

const L = AUTH_LABELS.otp

type RegisterOtpStepProps = {
  onVerify: (code: string) => Promise<unknown>
  onResend: () => Promise<unknown>
  verifying: boolean
  resending: boolean
  phone: string
  otp: ReturnType<typeof useOtp>
}

export function RegisterOtpStep({ onVerify, onResend, verifying, resending, phone, otp }: RegisterOtpStepProps) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)

  const run = async (action: () => Promise<unknown>) => {
    if (verifying || resending) return
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(otp.fail(err) ?? userMessage(err))
      setCode("")
    }
  }

  const verify = (value: string) => {
    if (otp.exhausted) {
      setCode("")
      return setError(OTP_ERRORS.exhausted)
    }
    const parsed = otpSchema.safeParse({ code: value })
    if (!parsed.success) return setError(parsed.error.issues[0].message)
    void run(() => onVerify(value))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    verify(code)
  }

  return (
    <form onSubmit={onSubmit}>
      <AuthShell
        title={L.title}
        className="lg:pt-[50px]"
        action={
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={resending || verifying}
              onClick={() => {
                setCode("")
                void run(onResend)
              }}
              className={cn(
                "self-center text-base leading-5 font-light text-brand-ink outline-none hover:text-brand-burgundy focus-visible:underline disabled:opacity-60",
                !error && "lg:-mt-7",
              )}
            >
              {L.resend}
            </button>
            <SubmitButton loading={verifying}>{L.submit}</SubmitButton>
          </div>
        }
      >
        <p className="text-xl leading-[25px] font-light text-(--b-text-subtle)">{otp.mode ? L.enterCode : L.description}</p>
        <OtpDelivery
          mode={otp.mode}
          phone={phone}
          sends={otp.sends}
          exhausted={otp.exhausted}
          busy={verifying || resending}
          onUseCode={(value) => {
            setCode(value)
            verify(value)
          }}
          className="mt-3"
        />
        <div className="mt-3 flex flex-col gap-3">
          <OtpCodeInput value={code} onChange={setCode} onComplete={verify} invalid={!!error} />
          {error && <FormAlert>{error}</FormAlert>}
        </div>
      </AuthShell>
    </form>
  )
}
