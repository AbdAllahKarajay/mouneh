/**
 * @component EditProfileDialog, PhoneDialog, PasswordDialog
 * @feature account
 * @purpose The three profile actions. Not designed in Figma: they follow the account dialog style (ط1).
 * @rules - Name: 1–100 each. Phone: OTP sent to the new number, resend after 45 s. Password: current + new + confirm (8–128).
 *        - The three password fields have the eye (crossed while hidden) to show / hide what is typed (PasswordField).
 *        - A saved change updates the session user (header greeting). Wrong current password (400) goes under its field.
 *        - Profile form details stay in memory.
 * @data accountApi, useAuthStore.setUser
 * @used-by ProfilePage
 * @spec concept §3.9-أ · swagger PATCH /me, /me/phone/*, PUT /me/password
 */
import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { KeyRound, Pencil, PhoneCall } from "lucide-react"
import { useForm, type FieldValues, type Path, type UseFormSetError } from "react-hook-form"
import { z } from "zod"
import { toApiError } from "@/shared/api"
import { authApi, useAuthStore } from "@/shared/auth"
import { OTP_ERRORS, useOtp } from "@/shared/auth/useOtp"
import { isValidPhone, toApiPhone } from "@/shared/lib/phone"
import { useCountdown } from "@/shared/lib/useCountdown"
import type { OtpSentResponse, User } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { Field, PasswordField, PhoneField, TextField } from "@/shared/ui/form"
import { DialogButton, IconDialog } from "@/shared/ui/IconDialog"
import { OtpCodeInput } from "@/shared/ui/OtpCodeInput"
import { OtpToast } from "@/shared/ui/OtpToast"
import { accountApi } from "../api"
import { ACCOUNT_LABELS } from "../labels"

const L = ACCOUNT_LABELS.dialogs
const V = ACCOUNT_LABELS.validation
const RESEND_SECONDS = 45

type DialogProps = { open: boolean; onClose: () => void; onSaved: (message: string) => void }

function errorMessage(err: unknown): string {
  const e = toApiError(err)
  if (e.isRateLimited) return ACCOUNT_LABELS.rateLimited
  return /[؀-ۿ]/.test(e.message) && !e.isValidation ? e.message : ACCOUNT_LABELS.error
}

/** Puts 422 details under their fields; returns a general message when none matches. */
function applyError<T extends FieldValues>(err: unknown, fields: readonly Path<T>[], setError: UseFormSetError<T>): string | null {
  const matched = toApiError(err).details.flatMap((d) => fields.filter((f) => f === d.field))
  matched.forEach((f) => setError(f, { message: V.invalid }))
  return matched.length ? null : errorMessage(err)
}

function Buttons({ submitLabel, loading, onCancel }: { submitLabel: string; loading: boolean; onCancel: () => void }) {
  return (
    <div className="mt-6 flex gap-3">
      <DialogButton type="submit" loading={loading}>
        {submitLabel}
      </DialogButton>
      <DialogButton variant="outline" onClick={onCancel}>
        {L.cancel}
      </DialogButton>
    </div>
  )
}

const name = z.string().trim().min(1, V.required).max(100, V.tooLong)
const profileSchema = z.object({ first_name: name, last_name: name })
type ProfileValues = z.infer<typeof profileSchema>

export function EditProfileDialog({ user, ...props }: DialogProps & { user: User }) {
  return (
    <IconDialog open={props.open} onClose={props.onClose} icon={Pencil} title={L.editTitle}>
      <EditProfileForm user={user} {...props} />
    </IconDialog>
  )
}

function EditProfileForm({ user, onClose, onSaved }: DialogProps & { user: User }) {
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { first_name: user.first_name, last_name: user.last_name },
  })
  const { register, handleSubmit, setError, formState } = form
  const { errors, isSubmitting } = formState
  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      useAuthStore.getState().setUser(await accountApi.update(values))
      onSaved(ACCOUNT_LABELS.saved.profile)
    } catch (err) {
      setFormError(applyError(err, ["first_name", "last_name"], setError))
    }
  })
  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <Field label={ACCOUNT_LABELS.info.firstName} error={errors.first_name?.message}>
        {(ids) => <TextField {...ids} {...register("first_name")} />}
      </Field>
      <Field label={ACCOUNT_LABELS.info.lastName} error={errors.last_name?.message}>
        {(ids) => <TextField {...ids} {...register("last_name")} />}
      </Field>
      {formError && <FormAlert>{formError}</FormAlert>}
      <Buttons submitLabel={L.save} loading={isSubmitting} onCancel={onClose} />
    </form>
  )
}

const phoneSchema = z.object({ phone: z.string().trim().min(1, V.required).refine(isValidPhone, V.phone) })
type PhoneValues = z.infer<typeof phoneSchema>

export function PhoneDialog(props: DialogProps) {
  const [phone, setPhone] = useState<string | null>(null)
  const otp = useOtp()
  const close = () => {
    setPhone(null)
    props.onClose()
  }
  return (
    <IconDialog
      open={props.open}
      onClose={close}
      icon={PhoneCall}
      title={L.phoneTitle}
      description={<p>{phone ? L.codeHint : L.phoneHint}</p>}
    >
      {phone ? (
        <PhoneCodeForm
          phone={phone}
          otp={otp}
          onCancel={() => setPhone(null)}
          onSaved={() => {
            setPhone(null)
            props.onSaved(ACCOUNT_LABELS.saved.phone)
          }}
        />
      ) : (
        <PhoneForm
          onCancel={close}
          onSent={(next, sent) => {
            otp.restart()
            otp.onSent(sent)
            setPhone(next)
          }}
        />
      )}
    </IconDialog>
  )
}

async function requestPhone(phone: string): Promise<OtpSentResponse | string> {
  try {
    return await accountApi.requestPhone({ phone })
  } catch (err) {
    const e = toApiError(err)
    if (e.isConflict) return V.phoneTaken
    return e.isValidation ? V.phone : errorMessage(err)
  }
}

function PhoneForm({ onCancel, onSent }: { onCancel: () => void; onSent: (phone: string, sent: OtpSentResponse) => void }) {
  const form = useForm<PhoneValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  })
  const { register, handleSubmit, setError, formState } = form
  const submit = handleSubmit(async (values) => {
    const phone = toApiPhone(values.phone)
    const sent = await requestPhone(phone)
    if (typeof sent === "string") setError("phone", { message: sent })
    else onSent(phone, sent)
  })
  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <Field label={L.newPhone} error={formState.errors.phone?.message}>
        {(ids) => <PhoneField {...ids} {...register("phone")} />}
      </Field>
      <Buttons submitLabel={L.sendCode} loading={formState.isSubmitting} onCancel={onCancel} />
    </form>
  )
}

type PhoneCodeFormProps = { phone: string; otp: ReturnType<typeof useOtp>; onCancel: () => void; onSaved: () => void }

function PhoneCodeForm({ phone, otp, onCancel, onSaved }: PhoneCodeFormProps) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const countdown = useCountdown()

  async function verify(value: string) {
    if (busy || value.length !== 6) return
    if (otp.exhausted) {
      setCode("")
      return setError(OTP_ERRORS.exhausted)
    }
    setError(null)
    setBusy(true)
    try {
      useAuthStore.getState().setUser(await accountApi.verifyPhone({ phone, code: value }))
      onSaved()
    } catch (err) {
      setError(otp.fail(err) ?? errorMessage(err))
      setCode("")
      setBusy(false)
    }
  }

  async function resend() {
    setSent(true)
    countdown.start(RESEND_SECONDS)
    setCode("")
    setError(null)
    const next = await requestPhone(phone)
    if (typeof next === "string") setError(next)
    else otp.onSent(next)
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void verify(code)
      }}
      className="flex flex-col gap-4"
    >
      <OtpToast
        mode={otp.mode}
        sends={otp.sends}
        exhausted={otp.exhausted}
        busy={busy}
        onUseCode={(value) => {
          setCode(value)
          void verify(value)
        }}
      />
      <OtpCodeInput value={code} onChange={setCode} onComplete={(value) => void verify(value)} invalid={error !== null} />
      {error && <FormAlert>{error}</FormAlert>}
      <button
        type="button"
        disabled={sent && countdown.remaining > 0}
        onClick={() => void resend()}
        className="mx-auto rounded-sm text-base font-light text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50"
      >
        {L.resend} {countdown.remaining > 0 && countdown.label}
      </button>
      <Buttons submitLabel={L.verify} loading={busy} onCancel={onCancel} />
    </form>
  )
}

const passwordSchema = z
  .object({
    current_password: z.string().min(1, V.required),
    password: z.string().min(8, V.password).max(128, V.password),
    confirm_password: z.string().min(1, V.required),
  })
  .refine((v) => v.password === v.confirm_password, { path: ["confirm_password"], message: V.mismatch })
type PasswordValues = z.infer<typeof passwordSchema>

export function PasswordDialog(props: DialogProps) {
  return (
    <IconDialog open={props.open} onClose={props.onClose} icon={KeyRound} title={L.passwordTitle}>
      <PasswordForm {...props} />
    </IconDialog>
  )
}

/** The backend revokes every refresh token on a password change: sign in again so this session lasts. */
async function renewSession(password: string) {
  const { user, updateTokens } = useAuthStore.getState()
  if (!user) return
  try {
    updateTokens(await authApi.login({ phone: user.phone, password }))
  } catch {
    // The password did change; this session simply ends when its access token expires.
  }
}

function PasswordForm({ onClose, onSaved }: DialogProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: "", password: "", confirm_password: "" },
  })
  const { errors, isSubmitting } = formState
  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await accountApi.changePassword(values)
      await renewSession(values.password)
      onSaved(ACCOUNT_LABELS.saved.password)
    } catch (err) {
      if (toApiError(err).status === 400) setError("current_password", { message: V.currentWrong })
      else setFormError(applyError(err, ["current_password", "password", "confirm_password"], setError))
    }
  })
  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <Field label={L.currentPassword} error={errors.current_password?.message}>
        {(ids) => <PasswordField autoComplete="current-password" showLabel={L.showPassword} hideLabel={L.hidePassword} {...ids} {...register("current_password")} />}
      </Field>
      <Field label={L.newPassword} error={errors.password?.message}>
        {(ids) => <PasswordField autoComplete="new-password" showLabel={L.showPassword} hideLabel={L.hidePassword} {...ids} {...register("password")} />}
      </Field>
      <Field label={L.confirmPassword} error={errors.confirm_password?.message}>
        {(ids) => <PasswordField autoComplete="new-password" showLabel={L.showPassword} hideLabel={L.hidePassword} {...ids} {...register("confirm_password")} />}
      </Field>
      {formError && <FormAlert>{formError}</FormAlert>}
      <Buttons submitLabel={L.save} loading={isSubmitting} onCancel={onClose} />
    </form>
  )
}
