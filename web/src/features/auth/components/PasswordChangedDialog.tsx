/**
 * @component PasswordChangedDialog
 * @feature auth
 * @purpose Figma success popup over the new-password screen: check icon, title, text and a login button.
 * @rules 560px, radius 16, padding 40, gap 18, brand-cream, sand border; overlay --b-overlay at 49%.
 *        Any dismissal (Esc, outside click) goes to login too: the old password no longer works.
 *        Built on the radix Dialog primitive because ui/dialog (A) has a fixed overlay.
 * @used-by ForgotPasswordPage
 * @spec Figma Auth/تعيين كلمة مرور جديدة (popup)
 */
import { Check } from "lucide-react"
import { Dialog } from "radix-ui"
import { useNavigate } from "react-router-dom"
import { AUTH_PATHS } from "@/shared/auth"
import { AUTH_LABELS } from "../labels"
import { SubmitButton } from "@/shared/ui/feedback"

const L = AUTH_LABELS.forgot

export function PasswordChangedDialog({ open }: { open: boolean }) {
  const navigate = useNavigate()
  const goToLogin = () => navigate(AUTH_PATHS.login, { replace: true })

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && goToLogin()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-(--b-overlay)/49" />
        <Dialog.Content className="fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100%-2rem)] w-[560px] max-w-[calc(100%-2rem)] flex-col items-center gap-[18px] overflow-y-auto rounded-[16px] border border-brand-sand bg-brand-cream p-6 text-center outline-none sm:p-10">
          <span className="grid size-[84px] place-items-center rounded-full bg-brand-sand text-brand-olive">
            <Check className="size-9" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <Dialog.Title className="pt-[3px] pb-1 text-3xl leading-tight sm:text-4xl sm:leading-[45px] font-bold text-brand-burgundy">
            {L.doneTitle}
          </Dialog.Title>
          <Dialog.Description className="text-lg leading-[22px] font-light text-(--b-text-soft)">
            {L.doneDescription}
          </Dialog.Description>
          <SubmitButton type="button" onClick={goToLogin} className="h-[49px]">
            {L.goToLogin}
          </SubmitButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
