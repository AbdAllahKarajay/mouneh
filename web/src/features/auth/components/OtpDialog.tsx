/**
 * @component OtpDialog
 * @feature auth
 * @purpose Figma "pop up": collects the 6-digit SMS code after registration, with resend and close.
 * @data Calls onVerify(code) / onResend() supplied by the page (useRegisterFlow); shows their errors.
 * @rules - 410×280, radius 16, brand-cream; X at the end side (left in RTL); digits typed LTR.
 *        - Code must be exactly 6 digits (swagger OtpVerifyRequest). Submits automatically when the 6th digit is typed.
 *        - 400 INVALID_OTP / 422 / 429 are shown in a FormAlert under the digits; the code is cleared on error and on resend.
 *        - The digit input is never disabled (disabling drops focus); double submits are ignored while verifying.
 *        - Digits use Cocon Next Arabic (Figma Frutiger LT Arabic is not available, ف7).
 * @uses Dialog (ui), InputOTP (ui, input-otp), SubmitButton, FormAlert
 * @used-by RegisterPage
 * @spec Figma auth/pop up · swagger POST /auth/register/verify-otp, POST /auth/register (resend, ف3)
 */
import { useState, type FormEvent } from "react"
import { XIcon } from "lucide-react"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { toApiError } from "@/shared/api"
import { AUTH_LABELS } from "../labels"
import { otpSchema } from "../schemas"
import { FormAlert, SubmitButton } from "./feedback"

const L = AUTH_LABELS.otp

type OtpDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onVerify: (code: string) => Promise<unknown>
  onResend: () => Promise<unknown>
  verifying: boolean
  resending: boolean
}

function errorMessage(err: unknown) {
  const apiError = toApiError(err)
  return apiError.isRateLimited ? AUTH_LABELS.rateLimited(apiError.retryAfterSeconds) : apiError.message
}

export function OtpDialog({ open, onOpenChange, onVerify, onResend, verifying, resending }: OtpDialogProps) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)

  const verify = async (value: string) => {
    const parsed = otpSchema.safeParse({ code: value })
    if (!parsed.success) return setError(parsed.error.issues[0].message)
    if (verifying) return
    setError(null)
    try {
      await onVerify(value)
    } catch (err) {
      setError(errorMessage(err))
      setCode("") // keep focus in the (still enabled) input so the customer can retype at once
    }
  }

  const resend = async () => {
    setError(null)
    setCode("")
    try {
      await onResend()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void verify(code)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setCode("")
          setError(null)
        }
        onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="w-[410px] max-w-[calc(100%-2rem)] gap-0 rounded-[16px] bg-brand-cream px-8 pt-6 pb-6 text-brand-ink ring-0 sm:max-w-[410px]"
      >
        <DialogClose
          aria-label={L.close}
          className="absolute end-[15px] top-[11px] grid size-6 place-items-center rounded-sm text-brand-ink outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          <XIcon className="size-6" strokeWidth={2} />
        </DialogClose>

        <form onSubmit={onSubmit} className="flex flex-col">
          <DialogTitle className="text-start text-xl leading-[25px] font-bold text-brand-burgundy">{L.title}</DialogTitle>
          <DialogDescription className="mt-1 text-center text-xl leading-[25px] font-light text-(--b-text-subtle)">
            {L.description}
          </DialogDescription>

          <div dir="ltr" className="mt-[15px] flex justify-center">
            <InputOTP
              maxLength={6}
              value={code}
              onChange={(value) => {
                setCode(value)
                if (value.length === 6) void verify(value)
              }}
              inputMode="numeric"
              pattern="^\d*$"
              autoFocus
              aria-label={L.codeLabel}
            >
              <InputOTPGroup className="gap-1.5">
                {Array.from({ length: 6 }, (_, i) => (
                  <InputOTPSlot
                    key={i}
                    index={i}
                    aria-invalid={error ? true : undefined}
                    className="h-[50px] w-10 rounded-[8px] border border-brand-sand bg-(--b-otp-cell) text-2xl font-normal text-brand-ink first:rounded-[8px] first:border last:rounded-[8px] data-[active=true]:border-brand-orange data-[active=true]:ring-0 aria-invalid:border-brand-burgundy"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          {error && <FormAlert className="mt-3">{error}</FormAlert>}

          <button
            type="button"
            onClick={() => void resend()}
            disabled={resending || verifying}
            className="mx-auto mt-[25px] text-base leading-5 font-light text-brand-ink outline-none hover:text-brand-burgundy focus-visible:underline disabled:opacity-60"
          >
            {L.resend}
          </button>

          <SubmitButton loading={verifying} className="mt-[18px]">
            {L.submit}
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  )
}
