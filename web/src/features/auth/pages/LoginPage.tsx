/**
 * @page LoginPage
 * @feature auth
 * @purpose Figma "لوغ ان": phone + password login, links to forgot password and sign up.
 * @data useLoginForm (POST /auth/login via useAuth).
 * @rules Keeps ?redirect= on the sign-up link so the visitor returns to the same page (concept §3.8).
 *        Spacing from Figma: title→form 36 · fields 25 · fields→forgot 24 · form→button 35 · button→footer 10.
 * @uses AuthShell, AuthField, PhoneInput, PasswordInput, SubmitButton, FormAlert
 * @used-by router (/login)
 * @spec Figma auth/لوغ ان · docs/figma-auth-report.md · swagger POST /auth/login
 */
import { Link, useLocation } from "react-router-dom"
import { AUTH_PATHS } from "@/shared/auth"
import { AuthShell } from "../components/AuthShell"
import { AuthField, PasswordInput, PhoneInput } from "../components/fields"
import { FormAlert, SubmitButton } from "../components/feedback"
import { useLoginForm } from "../hooks/useLoginForm"
import { AUTH_LABELS } from "../labels"

const L = AUTH_LABELS.login
const F = AUTH_LABELS.fields

export function LoginPage() {
  const { form, onSubmit, isSubmitting, formError } = useLoginForm()
  const { search } = useLocation()
  const errors = form.formState.errors

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-9">
        <h1 className="text-4xl leading-[45px] font-bold text-brand-burgundy">{L.title}</h1>

        <div className="flex flex-col gap-[35px]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-[25px]">
              <AuthField label={F.phone} error={errors.phone?.message}>
                {({ inputId, errorId }) => (
                  <PhoneInput
                    id={inputId}
                    errorId={errorId}
                    invalid={!!errors.phone}
                    autoComplete="username"
                    {...form.register("phone")}
                  />
                )}
              </AuthField>
              <AuthField label={F.password} error={errors.password?.message}>
                {({ inputId, errorId }) => (
                  <PasswordInput
                    id={inputId}
                    errorId={errorId}
                    invalid={!!errors.password}
                    {...form.register("password")}
                  />
                )}
              </AuthField>
            </div>
            <Link
              to={AUTH_PATHS.forgotPassword}
              className="self-start text-2xl leading-none font-light text-brand-ink hover:text-brand-burgundy"
            >
              {L.forgotPassword}
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            {formError && <FormAlert>{formError}</FormAlert>}
            <SubmitButton loading={isSubmitting}>{L.submit}</SubmitButton>
            <p className="text-center text-xl leading-[25px] font-bold text-brand-ink">
              {L.noAccount}{" "}
              <Link to={`${AUTH_PATHS.register}${search}`} className="text-brand-burgundy hover:underline">
                {L.createAccount}
              </Link>
            </p>
          </div>
        </div>
      </form>
    </AuthShell>
  )
}
