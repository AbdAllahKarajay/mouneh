/**
 * @page RegisterPage
 * @feature auth
 * @purpose Figma "إنشاء حساب" (light version): names, phone (+963), password, confirm, terms sentence → OTP dialog.
 * @data useRegisterFlow (POST /auth/register → POST /auth/register/verify-otp → session).
 * @rules No address at sign-up (concept §3.8). Terms are accepted by submitting (ف1). Keeps ?redirect= on the login link.
 *        Spacing from Figma: names side by side (314 each), fields 25, form→button 35, button→footer 15.
 * @uses AuthShell, AuthField, TextInput, PhoneInput, PasswordInput, SubmitButton, FormAlert, OtpDialog
 * @used-by router (/register)
 * @spec Figma auth/إنشاء حساب · docs/figma-auth-report.md · swagger RegisterRequest
 */
import { Link, useLocation } from "react-router-dom"
import { AUTH_PATHS } from "@/shared/auth"
import { AuthShell } from "../components/AuthShell"
import { AuthField, PasswordInput, PhoneInput, TextInput } from "../components/fields"
import { FormAlert, SubmitButton } from "../components/feedback"
import { OtpDialog } from "../components/OtpDialog"
import { useRegisterFlow } from "../hooks/useRegisterFlow"
import { AUTH_LABELS, TERMS_PATH } from "../labels"

const L = AUTH_LABELS.register
const F = AUTH_LABELS.fields

export function RegisterPage() {
  const { form, onSubmit, isSubmitting, formError, otp } = useRegisterFlow()
  const { search } = useLocation()
  const errors = form.formState.errors

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-9">
        <h1 className="text-4xl leading-[45px] font-bold text-brand-burgundy">{L.title}</h1>

        <div className="flex flex-col gap-[35px]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-[25px]">
              <div className="grid gap-[25px] sm:grid-cols-2 sm:gap-[27px]">
                <AuthField label={F.firstName} error={errors.first_name?.message}>
                  {({ inputId, errorId }) => (
                    <TextInput
                      id={inputId}
                      errorId={errorId}
                      invalid={!!errors.first_name}
                      autoComplete="given-name"
                      {...form.register("first_name")}
                    />
                  )}
                </AuthField>
                <AuthField label={F.lastName} error={errors.last_name?.message}>
                  {({ inputId, errorId }) => (
                    <TextInput
                      id={inputId}
                      errorId={errorId}
                      invalid={!!errors.last_name}
                      autoComplete="family-name"
                      {...form.register("last_name")}
                    />
                  )}
                </AuthField>
              </div>
              <AuthField label={F.phone} error={errors.phone?.message}>
                {({ inputId, errorId }) => (
                  <PhoneInput
                    id={inputId}
                    errorId={errorId}
                    invalid={!!errors.phone}
                    withDialCode
                    autoComplete="tel-national"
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
                    autoComplete="new-password"
                    {...form.register("password")}
                  />
                )}
              </AuthField>
              <AuthField label={F.confirmPassword} error={errors.confirm_password?.message}>
                {({ inputId, errorId }) => (
                  <PasswordInput
                    id={inputId}
                    errorId={errorId}
                    invalid={!!errors.confirm_password}
                    autoComplete="new-password"
                    {...form.register("confirm_password")}
                  />
                )}
              </AuthField>
            </div>
            <p className="text-2xl leading-[30px] font-light text-brand-ink">
              {L.termsPrefix}
              <Link to={TERMS_PATH} className="underline underline-offset-4 hover:text-brand-burgundy">
                {L.termsLink}
              </Link>
            </p>
          </div>

          <div className="flex flex-col gap-[15px]">
            {formError && <FormAlert>{formError}</FormAlert>}
            <SubmitButton loading={isSubmitting}>{L.submit}</SubmitButton>
            <p className="text-center text-xl leading-[25px] font-bold text-brand-ink">
              {L.haveAccount}{" "}
              <Link to={`${AUTH_PATHS.login}${search}`} className="text-brand-burgundy hover:underline">
                {L.login}
              </Link>
            </p>
          </div>
        </div>
      </form>

      <OtpDialog
        open={otp.open}
        onOpenChange={otp.setOpen}
        onVerify={otp.verify}
        onResend={otp.resend}
        verifying={otp.verifying}
        resending={otp.resending}
      />
    </AuthShell>
  )
}
