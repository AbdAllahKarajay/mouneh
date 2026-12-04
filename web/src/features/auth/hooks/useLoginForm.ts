/**
 * @hook useLoginForm
 * @feature auth
 * @purpose Login form state + submit: validates, normalizes the phone, calls useAuth().login, then returns to the saved page.
 * @data react-hook-form + zod (loginSchema) · useAuth (POST /auth/login) · readReturnTo(?redirect=)
 * @returns form, onSubmit, isSubmitting, formError
 * @rules 422 → field errors; 401/403/429/network → formError (FormAlert).
 *        The phone survives a refresh (useFormDraft); the password is never stored.
 * @used-by LoginPage
 * @spec concept.md §3.8 · swagger POST /auth/login
 */
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useLocation, useNavigate } from "react-router-dom"
import { readReturnTo, useAuth } from "@/shared/auth"
import { applyApiError } from "../lib/form-errors"
import { toApiPhone } from "@/shared/lib/phone"
import { useFormDraft } from "@/shared/lib/useFormDraft"
import { loginSchema, type LoginValues } from "../schemas"

export function useLoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: "", password: "" },
  })
  useFormDraft("login", form, { omit: ["password"] })

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      await login({ phone: toApiPhone(values.phone), password: values.password })
      navigate(readReturnTo(location.search), { replace: true })
    } catch (err) {
      setFormError(applyApiError(err, ["phone", "password"], form.setError))
    }
  })

  return { form, onSubmit, isSubmitting: form.formState.isSubmitting, formError }
}
