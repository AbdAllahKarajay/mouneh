/**
 * @hook useForgotPasswordFlow
 * @feature auth
 * @purpose Password recovery in 4 steps: phone → code → new password → done.
 * @data authApi.forgotPassword → verifyPasswordOtp (reset_token) → resetPassword · react-hook-form + zod per step.
 * @returns step, phone, phoneForm/submitPhone, code step (verifyCode, resendCode, changePhone, countdown),
 *          passwordForm/submitPassword, formError
 * @rules - Phone sent as +963XXXXXXXXX (ف2). forgot always answers 202 (no "not registered" message, ف4).
 *        - Resend = forgotPassword again; enabled after the 45 s countdown, or after Retry-After on 429 (ف13).
 *        - Figma has one password field: confirm_password is sent equal to password (ف11).
 *        - INVALID_RESET_TOKEN on reset → message; the customer restarts with "تغيير الرقم" / from step 1.
 * @used-by ForgotPasswordPage
 * @spec concept.md §3.8 · swagger /auth/password/forgot, /verify-otp, /reset · docs/figma-auth-report.md §5
 */
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toApiError } from "@/shared/api"
import { authApi } from "@/shared/auth"
import { AUTH_LABELS } from "../labels"
import { applyApiError } from "../lib/form-errors"
import { toApiPhone } from "../lib/phone"
import { newPasswordSchema, otpSchema, phoneOnlySchema, type NewPasswordValues, type PhoneOnlyValues } from "../schemas"
import { useCountdown } from "./useCountdown"

export type ForgotStep = "phone" | "code" | "password" | "done"

const RESEND_SECONDS = 45

function messageOf(err: unknown) {
  const e = toApiError(err)
  return e.isRateLimited ? AUTH_LABELS.rateLimited(e.retryAfterSeconds) : e.message
}

export function useForgotPasswordFlow() {
  const [step, setStep] = useState<ForgotStep>("phone")
  const [phone, setPhone] = useState("")
  const [resetToken, setResetToken] = useState("")
  const [formError, setFormError] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const countdown = useCountdown()

  const phoneForm = useForm<PhoneOnlyValues>({ resolver: zodResolver(phoneOnlySchema), defaultValues: { phone: "" } })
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
      await authApi.forgotPassword({ phone: apiPhone })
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
    const parsed = otpSchema.safeParse({ code: value })
    if (!parsed.success) return setFormError(parsed.error.issues[0].message)
    setFormError(null)
    setVerifying(true)
    try {
      const { reset_token } = await authApi.verifyPasswordOtp({ phone, code: value })
      setResetToken(reset_token)
      goTo("password")
    } catch (err) {
      setFormError(messageOf(err))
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
      await authApi.forgotPassword({ phone })
      startCountdownFrom()
    } catch (err) {
      setFormError(messageOf(err))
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
      setFormError(applyApiError(err, ["password"], passwordForm.setError))
    }
  })

  return {
    step,
    formError,
    phoneForm,
    submitPhone,
    codeStep: { code, setCode, verifyCode, verifying, resendCode, resending, changePhone, countdown },
    passwordForm,
    submitPassword,
  }
}
