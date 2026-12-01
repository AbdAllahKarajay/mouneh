/**
 * @page ForgotPasswordPage
 * @feature auth
 * @purpose Figma "استعادة كلمة المرور": 4 steps on one route — phone → code (+ countdown, resend, change number)
 *          → new password → success with a login button.
 * @data useForgotPasswordFlow (POST /auth/password/forgot → /verify-otp → /reset).
 * @rules No "phone not registered" message: the API answers the same for any phone (ف4).
 *        One password field; confirmation sent equal (ف11). Countdown 45 s (ف13).
 * @uses RecoveryShell, RecoveryCard, AuthField, PhoneInput, PasswordInput, OtpCodeInput, SubmitButton, FormAlert
 * @used-by router (/forgot-password)
 * @spec concept.md §3.8 · swagger /auth/password/* · docs/figma-auth-report.md §5
 */
import { useEffect } from "react"
import { Check } from "lucide-react"
import { Link } from "react-router-dom"
import { AUTH_PATHS } from "@/shared/auth"
import { AuthField, PasswordInput, PhoneInput } from "../components/fields"
import { FormAlert, SubmitButton } from "../components/feedback"
import { OtpCodeInput } from "../components/OtpCodeInput"
import { CARD_INPUT_BOX, RecoveryCard, RecoveryShell } from "../components/RecoveryLayout"
import { useForgotPasswordFlow } from "../hooks/useForgotPasswordFlow"
import { AUTH_LABELS } from "../labels"

const L = AUTH_LABELS.forgot
const cardLabel = "self-center text-xl font-normal"

export function ForgotPasswordPage() {
  const flow = useForgotPasswordFlow()
  const { codeStep } = flow

  // Each step autofocuses its input, which can scroll the card under the sticky header: show the step from the top.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [flow.step])

  return (
    <RecoveryShell title={L.pageTitle}>
      {flow.step === "phone" && (
        <RecoveryCard title={L.phoneTitle} description={L.phoneDescription}>
          <form onSubmit={flow.submitPhone} noValidate className="flex flex-col gap-4">
            <AuthField
              label={L.phoneLabel}
              labelClassName={cardLabel}
              error={flow.phoneForm.formState.errors.phone?.message}
            >
              {({ inputId, errorId }) => (
                <PhoneInput
                  id={inputId}
                  errorId={errorId}
                  invalid={!!flow.phoneForm.formState.errors.phone}
                  autoComplete="tel"
                  boxClassName={`${CARD_INPUT_BOX} px-4`}
                  className="text-center"
                  {...flow.phoneForm.register("phone")}
                />
              )}
            </AuthField>
            {flow.formError && <FormAlert>{flow.formError}</FormAlert>}
            <SubmitButton loading={flow.phoneForm.formState.isSubmitting}>{L.sendCode}</SubmitButton>
          </form>
        </RecoveryCard>
      )}

      {flow.step === "code" && (
        <RecoveryCard title={L.codeTitle} description={L.codeDescription}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void codeStep.verifyCode(codeStep.code)
            }}
            className="flex flex-col"
          >
            <OtpCodeInput
              value={codeStep.code}
              onChange={codeStep.setCode}
              onComplete={(value) => void codeStep.verifyCode(value)}
              invalid={!!flow.formError}
            />
            <p dir="ltr" className="mt-4 text-center text-base font-light text-brand-burgundy" aria-live="polite">
              {codeStep.countdown.remaining > 0 ? codeStep.countdown.label : " "}
            </p>
            {flow.formError && <FormAlert className="mt-3">{flow.formError}</FormAlert>}
            <SubmitButton loading={codeStep.verifying} className="mt-4">
              {L.verify}
            </SubmitButton>
            <div className="mt-3 flex items-center justify-between text-base font-light">
              <button
                type="button"
                onClick={() => void codeStep.resendCode()}
                disabled={codeStep.countdown.remaining > 0 || codeStep.resending}
                className="text-brand-ink outline-none hover:text-brand-burgundy focus-visible:underline disabled:cursor-not-allowed disabled:text-(--b-text-subtle) disabled:opacity-60"
              >
                {L.resend}
              </button>
              <button
                type="button"
                onClick={codeStep.changePhone}
                className="text-brand-burgundy outline-none hover:underline focus-visible:underline"
              >
                {L.changePhone}
              </button>
            </div>
          </form>
        </RecoveryCard>
      )}

      {flow.step === "password" && (
        <RecoveryCard title={L.passwordTitle} description={L.passwordDescription}>
          <form onSubmit={flow.submitPassword} noValidate className="flex flex-col gap-4">
            <AuthField
              label={L.passwordLabel}
              labelClassName="text-xl font-normal"
              error={flow.passwordForm.formState.errors.password?.message}
            >
              {({ inputId, errorId }) => (
                <PasswordInput
                  id={inputId}
                  errorId={errorId}
                  invalid={!!flow.passwordForm.formState.errors.password}
                  autoComplete="new-password"
                  boxClassName={CARD_INPUT_BOX}
                  className="ps-4 pe-14"
                  autoFocus
                  {...flow.passwordForm.register("password")}
                />
              )}
            </AuthField>
            {flow.formError && <FormAlert>{flow.formError}</FormAlert>}
            <SubmitButton loading={flow.passwordForm.formState.isSubmitting}>{L.setPassword}</SubmitButton>
          </form>
        </RecoveryCard>
      )}

      {flow.step === "done" && (
        <RecoveryCard
          title={L.doneTitle}
          description={L.doneDescription}
          className="max-w-[520px]"
          icon={
            <span className="grid size-16 place-items-center rounded-full bg-brand-sand text-brand-olive">
              <Check className="size-7" strokeWidth={2.5} aria-hidden="true" />
            </span>
          }
        >
          <Link
            to={AUTH_PATHS.login}
            className="flex h-[50px] w-full items-center justify-center rounded-[10px] bg-brand-burgundy px-6 text-xl leading-none font-bold text-(--b-on-primary) outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
          >
            {L.goToLogin}
          </Link>
        </RecoveryCard>
      )}
    </RecoveryShell>
  )
}
