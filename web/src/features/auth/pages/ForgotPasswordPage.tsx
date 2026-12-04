/**
 * @page ForgotPasswordPage
 * @feature auth
 * @purpose Figma "استعادة كلمة المرور" / "تعيين كلمة مرور جديدة": phone → code (countdown, resend, change number)
 *          → new password → success popup over the last screen.
 * @data useForgotPasswordFlow (POST /auth/password/forgot → /verify-otp → /reset).
 * @rules No "phone not registered" message: the API answers the same for any phone (ف4).
 *        One password field; confirmation sent equal (ف11). Countdown 45 s (ف13).
 *        Each step is keyed, so the form rises in again (AuthShell m-enter) when the step changes.
 * @uses AuthShell, AuthField, PhoneInput, PasswordInput, OtpCodeInput, SubmitButton, FormAlert, PasswordChangedDialog
 * @used-by router (/forgot-password)
 * @spec concept.md §3.8 · swagger /auth/password/* · docs/figma-auth-report.md
 */
import { AuthShell } from "../components/AuthShell"
import { AuthField, PasswordInput, PhoneInput } from "../components/fields"
import { FormAlert, SubmitButton } from "@/shared/ui/feedback"
import { OtpCodeInput } from "@/shared/ui/OtpCodeInput"
import { OtpToast } from "@/shared/ui/OtpToast"
import { PasswordChangedDialog } from "../components/PasswordChangedDialog"
import { useForgotPasswordFlow } from "../hooks/useForgotPasswordFlow"
import { AUTH_LABELS } from "../labels"

const L = AUTH_LABELS.forgot
const F = AUTH_LABELS.fields
const description = "text-lg leading-[22px] font-light text-(--b-text-soft)"
const linkButton =
  "text-base leading-5 font-normal text-brand-burgundy outline-none hover:underline focus-visible:underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50"

export function ForgotPasswordPage() {
  const { step, formError, phoneForm, submitPhone, codeStep, passwordForm, submitPassword } = useForgotPasswordFlow()
  const alert = formError && <FormAlert>{formError}</FormAlert>

  if (step === "phone") {
    const error = phoneForm.formState.errors.phone
    return (
      <form key="phone" onSubmit={submitPhone} noValidate>
        <AuthShell
          title={L.pageTitle}
          className="lg:pt-[3px]"
          action={<SubmitButton loading={phoneForm.formState.isSubmitting}>{L.sendCode}</SubmitButton>}
        >
          <div className="flex flex-col gap-[26px]">
            <p className={description}>{L.phoneDescription}</p>
            <AuthField label={F.phone} error={error?.message}>
              {({ inputId, errorId }) => (
                <PhoneInput id={inputId} errorId={errorId} invalid={!!error} {...phoneForm.register("phone")} />
              )}
            </AuthField>
            {alert}
          </div>
        </AuthShell>
      </form>
    )
  }

  if (step === "code") {
    const { remaining, label } = codeStep.countdown
    return (
      <form
        key="code"
        onSubmit={(e) => {
          e.preventDefault()
          void codeStep.verifyCode(codeStep.code)
        }}
      >
        <AuthShell
          title={L.pageTitle}
          className="lg:pt-[24px]"
          action={
            <div className="flex flex-col gap-2.5">
              <SubmitButton loading={codeStep.verifying}>{L.verify}</SubmitButton>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  className={linkButton}
                  disabled={remaining > 0 || codeStep.resending}
                  onClick={() => void codeStep.resendCode()}
                >
                  {L.resend}
                </button>
                <button type="button" className={linkButton} onClick={codeStep.changePhone}>
                  {L.changePhone}
                </button>
              </div>
            </div>
          }
        >
          <p className="text-base leading-5 font-light text-brand-ink">{L.codeDescription}</p>
          <OtpToast
            mode={codeStep.otp.mode}
            sends={codeStep.otp.sends}
            exhausted={codeStep.otp.exhausted}
            busy={codeStep.verifying || codeStep.resending}
            onUseCode={(value) => {
              codeStep.setCode(value)
              void codeStep.verifyCode(value)
            }}
          />
          <div className="mt-2 flex flex-col gap-2">
            <OtpCodeInput
              value={codeStep.code}
              onChange={codeStep.setCode}
              onComplete={(value) => void codeStep.verifyCode(value)}
              invalid={!!formError}
            />
            <p dir="ltr" className="min-h-[22px] text-center text-lg leading-[22px] font-light text-brand-burgundy">
              {remaining > 0 && label}
            </p>
            {alert}
          </div>
        </AuthShell>
      </form>
    )
  }

  const error = passwordForm.formState.errors.password
  return (
    <form key="password" onSubmit={submitPassword} noValidate>
      <AuthShell
        title={L.passwordTitle}
        className="lg:pt-[50px]"
        action={<SubmitButton loading={passwordForm.formState.isSubmitting}>{L.setPassword}</SubmitButton>}
      >
        <div className="flex flex-col gap-[26px]">
          <p className={description}>{L.passwordDescription}</p>
          <AuthField label={F.password} error={error?.message}>
            {({ inputId, errorId }) => (
              <PasswordInput
                id={inputId}
                errorId={errorId}
                invalid={!!error}
                autoComplete="new-password"
                {...passwordForm.register("password")}
              />
            )}
          </AuthField>
          {alert}
        </div>
      </AuthShell>
      <PasswordChangedDialog open={step === "done"} />
    </form>
  )
}
