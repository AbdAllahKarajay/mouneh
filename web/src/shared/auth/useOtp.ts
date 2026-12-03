/**
 * @hook useOtp
 * @module shared/auth
 * @purpose State of one sent OTP code, shared by sign-up, password recovery and phone change: how it was delivered and how
 *          many wrong tries it took.
 * @returns mode, resent, exhausted, onSent(response), fail(err)
 * @rules - Wrong, expired and worn-out codes are all 400 INVALID_OTP (Backend, 2026-12-03).
 *        - The server disables a code after 5 wrong tries, even for the right digits: `exhausted` then blocks verifying until
 *          a new code is sent. fail() returns the message for INVALID_OTP, or null for any other error.
 * @used-by useRegisterFlow, useForgotPasswordFlow, account PhoneDialog
 * @spec swagger OtpSentResponse, OtpVerifyRequest
 */
import { useCallback, useState } from "react"
import { toApiError } from "@/shared/api"
import type { OtpDeliveryMode, OtpSentResponse } from "@/shared/types/api"

const MAX_TRIES = 5

export const OTP_ERRORS = {
  invalid: "رمز التحقق غير صحيح أو منتهي الصلاحية.",
  exhausted: "انتهت محاولات هذا الرمز. اطلب رمزاً جديداً للمتابعة.",
} as const

type OtpState = { mode?: OtpDeliveryMode; sends: number; tries: number }

export function useOtp() {
  const [state, setState] = useState<OtpState>({ sends: 0, tries: 0 })

  const onSent = useCallback(
    ({ delivery_mode }: OtpSentResponse) => setState((s) => ({ mode: delivery_mode, sends: s.sends + 1, tries: 0 })),
    [],
  )
  const restart = useCallback(() => setState({ sends: 0, tries: 0 }), [])

  function fail(err: unknown): string | null {
    if (toApiError(err).code !== "INVALID_OTP") return null
    const tries = state.tries + 1
    setState((s) => ({ ...s, tries }))
    return tries >= MAX_TRIES ? OTP_ERRORS.exhausted : OTP_ERRORS.invalid
  }

  return { mode: state.mode, resent: state.sends > 1, exhausted: state.tries >= MAX_TRIES, onSent, restart, fail }
}
