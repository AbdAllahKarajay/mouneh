/**
 * @page LoginPage
 * @feature auth
 * @purpose Admin sign-in page (route /admin/login).
 * @data Calls useAuth().login → AuthProvider → authApi (Swagger POST /auth/login).
 * @rules - Validates input locally (Zod) before calling the API.
 *        - Shows the Backend/API error as returned; never simulates success.
 *        - Already signed in → redirected to the requested page or /admin.
 *        - No customer registration in the dashboard.
 * @uses BrandLogo, LoginForm, useAuth, validateLogin, LoadingState
 * @used-by router.tsx
 * @spec IMPLEMENTATION_PLAN §7
 */
import { useState } from "react"
import { Navigate, useLocation, useNavigate, type Location } from "react-router-dom"

import { BrandLogo } from "@/app/components/BrandLogo"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import { LoginForm } from "@/components/login-form"
import { authLabels } from "@/features/auth/labels"
import {
  validateLogin,
  type LoginFieldErrors,
  type LoginFormValues,
} from "@/features/auth/validation/login.schema"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { useAuth } from "@/shared/hooks/useAuth"
import { toApiError } from "@/shared/lib/api/api-error"

function redirectTarget(state: unknown): string {
  const from = (state as { from?: Location } | null)?.from
  if (from && from.pathname !== ROUTES.login) {
    return `${from.pathname}${from.search}${from.hash}`
  }
  return ROUTES.root
}

export function LoginPage() {
  const { status, login, sessionError } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [values, setValues] = useState<LoginFormValues>({ phone: "", password: "" })
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (status === "authenticated" && !isSubmitting) {
    return <Navigate to={redirectTarget(location.state)} replace />
  }

  function handleChange(field: keyof LoginFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit() {
    const { data, errors } = validateLogin(values)
    setFieldErrors(errors)
    if (!data) return

    setFormError(null)
    setIsSubmitting(true)
    try {
      await login(data)
      navigate(redirectTarget(location.state), { replace: true })
    } catch (error) {
      const apiError = toApiError(error)
      const { phone, password } = apiError.fieldErrors
      setFieldErrors({ phone, password })
      setFormError(
        apiError.kind === "unauthorized"
          ? authLabels.invalidCredentials
          : apiError.kind === "forbidden"
            ? authLabels.accountDisabled
            : apiError.message
      )
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col items-center gap-2 self-center">
          <BrandLogo size="lg" />
          <span className="text-lg font-semibold">{appLabels.brandName}</span>
        </div>
        {status === "loading" ? (
          <LoadingState label={authLabels.checkingSession} />
        ) : (
          <LoginForm
            values={values}
            fieldErrors={fieldErrors}
            formError={formError ?? sessionError?.message ?? null}
            isSubmitting={isSubmitting}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </div>
  )
}
