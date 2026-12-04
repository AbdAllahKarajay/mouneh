/**
 * @hook useRegisterFlow
 * @feature auth
 * @purpose Sign-up flow: form → POST /auth/register (OTP sent) → OTP screen → verify → session → back to the saved page.
 * @data react-hook-form + zod (registerSchema) · authApi.register / verifyRegistrationOtp · useAuth().startSession
 * @returns form, onSubmit, isSubmitting, formError, otp { open, verify, resend, verifying, resending, code state (useOtp) }
 * @rules - Name, phone and the terms box survive a refresh (useFormDraft); the password and the code are never stored.
 *        - The terms checkbox must be checked (swagger accept_terms). Figma has one password field: confirm_password is sent equal.
 *        - Phone sent as +963XXXXXXXXX (ف2). Resend = POST /auth/register again with the same body (ف3).
 *        - 409 (phone already registered) and other non-field errors → formError.
 *        - startSession also moves the guest cart into the new account (س14).
 * @used-by RegisterPage
 * @spec concept.md §3.8 · swagger POST /auth/register, POST /auth/register/verify-otp
 */
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useLocation, useNavigate } from "react-router-dom"
import { authApi, readReturnTo, useAuth } from "@/shared/auth"
import { useOtp } from "@/shared/auth/useOtp"
import type { RegisterRequest } from "@/shared/types/api"
import { applyApiError } from "../lib/form-errors"
import { toApiPhone } from "@/shared/lib/phone"
import { useFormDraft } from "@/shared/lib/useFormDraft"
import { registerSchema, type RegisterValues } from "../schemas"

const FIELDS = ["first_name", "last_name", "phone", "password", "accept_terms"] as const

export function useRegisterFlow() {
  const { startSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)
  const [request, setRequest] = useState<RegisterRequest | null>(null)
  const [otpOpen, setOtpOpen] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const otp = useOtp()

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { first_name: "", last_name: "", phone: "", password: "", accept_terms: false },
  })
  useFormDraft("register", form, { omit: ["password"] })

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    const body: RegisterRequest = {
      first_name: values.first_name.trim(),
      last_name: values.last_name.trim(),
      phone: toApiPhone(values.phone),
      password: values.password,
      confirm_password: values.password,
      accept_terms: true,
    }
    try {
      otp.onSent(await authApi.register(body))
      setRequest(body)
      setOtpOpen(true)
    } catch (err) {
      setFormError(applyApiError(err, FIELDS, form.setError))
    }
  })

  const verify = async (code: string) => {
    if (!request) return
    setVerifying(true)
    try {
      const auth = await authApi.verifyRegistrationOtp({ phone: request.phone, code })
      startSession(auth)
      setOtpOpen(false)
      navigate(readReturnTo(location.search), { replace: true })
    } finally {
      setVerifying(false)
    }
  }

  const resend = async () => {
    if (!request) return
    setResending(true)
    try {
      otp.onSent(await authApi.register(request))
    } finally {
      setResending(false)
    }
  }

  return {
    form,
    onSubmit,
    isSubmitting: form.formState.isSubmitting,
    formError,
    otp: { ...otp, open: otpOpen, verify, resend, verifying, resending },
  }
}
