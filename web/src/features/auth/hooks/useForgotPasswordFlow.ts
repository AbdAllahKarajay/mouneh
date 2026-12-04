/**
 * @hook useForgotPasswordFlow
 * @feature auth
 * @purpose Password recovery in 4 steps: phone → code → new password → done.
 * @data authApi.forgotPassword → verifyPasswordOtp (reset_token) → resetPassword · react-hook-form + zod per step.
 * @returns step, phone, phoneForm/submitPhone, code step (verifyCode, resendCode, changePhone, countdown),
 *          passwordForm/submitPassword, formError
 * @rules - The phone survives a refresh (useFormDraft); the code and the new password are never stored.
 *        - Phone sent as +963XXXXXXXXX (ف2). forgot always answers 202 (no "not registered" message, ف4).
 *        - Resend = forgotPassword again; enabled after the 45 s countdown, or after Retry-After on 429 (ف13).
 *        - Figma has one password field: confirm_password is sent equal to password (ف11).
 *        - 400 on reset = reset token invalid/expired (10 min) → back to step 1 with the message.
 * @used-by ForgotPasswordPage
 * @spec concept.md §3.8 · swagger /auth/password/forgot, /verify-otp, /reset · docs/figma-auth-report.md §5
 */
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toApiError } from "@/shared/api"
import { authApi } from "@/shared/auth"
import { OTP_ERRORS, useOtp } from "@/shared/auth/useOtp"
import { applyApiError, userMessage } from "../lib/form-errors"
import { toApiPhone } from "@/shared/lib/phone"
import { useFormDraft } from "@/shared/lib/useFormDraft"
import { newPasswordSchema, otpSchema, phoneOnlySchema, type NewPasswordValues, type PhoneOnlyValues } from "../schemas"
import { useCountdown } from "@/shared/lib/useCountdown"

export type ForgotStep = "phone" | "code" | "password" | "done"

const RESEND_SECONDS = 45

export function useForgotPasswordFlow() {
  const [step, setStep] = useState<ForgotStep>("phone")
  const [phone, setPhone] = useState("")
  const [resetToken, setResetToken] = useState("")
  const [formError, setFormError] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const countdown = useCountdown()
  const otp = useOtp()

  const phoneForm = useForm<PhoneOnlyValues>({ resolver: zodResolver(phoneOnlySchema), defaultValues: { phone: "" } })
  useFormDraft("forgot-password", phoneForm)
  const passwordForm = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "" },
  })

  const goTo = (next: ForgotStep) => {
    setFormError(null)
    setStep(next)
  }

  const startCountdownFrom = (err?: unknown) => {
    const retry = err ? toApiError(err).retryAfterSeconds : undefined
    countdown.start(retry ?? RESEND_SECONDS)
  }

  const submitPhone = phoneForm.handleSubmit(async (values) => {
    setFormError(null)
    const apiPhone = toApiPhone(values.phone)
    try {
      otp.restart()
      otp.onSent(await authApi.forgotPassword({ phone: apiPhone }))
      setPhone(apiPhone)
      setCode("")
      startCountdownFrom()
      goTo("code")
    } catch (err) {
      setFormError(applyApiError(err, ["phone"], phoneForm.setError))
    }
  })

  const verifyCode = async (value: string) => {
    if (verifying) return
    if (otp.exhausted) {
      setCode("")
      return setFormError(OTP_ERRORS.exhausted)
    }
    const parsed = otpSchema.safeParse({ code: value })
    if (!parsed.success) return setFormError(parsed.error.issues[0].message)
    setFormError(null)
    setVerifying(true)
    try {
      const { reset_token } = await authApi.verifyPasswordOtp({ phone, code: value })
      setResetToken(reset_token)
      goTo("password")
    } catch (err) {
      setFormError(otp.fail(err) ?? userMessage(err))
      setCode("")
    } finally {
      setVerifying(false)
    }
  }

  const resendCode = async () => {
    if (countdown.remaining > 0 || resending) return
    setFormError(null)
    setCode("")
    setResending(true)
    try {
      otp.onSent(await authApi.forgotPassword({ phone }))
      startCountdownFrom()
    } catch (err) {
      setFormError(userMessage(err))
      if (toApiError(err).isRateLimited) startCountdownFrom(err)
    } finally {
      setResending(false)
    }
  }

  const changePhone = () => {
    setCode("")
    goTo("phone")
  }

  const submitPassword = passwordForm.handleSubmit(async ({ password }) => {
    setFormError(null)
    try {
      await authApi.resetPassword({ reset_token: resetToken, password, confirm_password: password })
      goTo("done")
    } catch (err) {
      if (toApiError(err).status === 400) {
        passwordForm.reset()
        goTo("phone")
      }
      setFormError(applyApiError(err, ["password"], passwordForm.setError))
    }
  })

  return {
    step,
    formError,
    phoneForm,
    submitPhone,
    codeStep: { otp, code, setCode, verifyCode, verifying, resendCode, resending, changePhone, countdown },
    passwordForm,
    submitPassword,
  }
}
