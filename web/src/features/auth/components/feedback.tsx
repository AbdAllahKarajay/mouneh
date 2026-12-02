/**
 * @component SubmitButton, FormAlert
 * @feature auth
 * @purpose Figma primary button (40px, radius 10, burgundy, Regular 16 white) with a loading state,
 *          and the general error box (--b-error-surface, Light 14 burgundy).
 * @rules Loading/disabled/error are not designed (ف5): disabled + spinner, and the box from the old recovery popup.
 *        FormAlert is used for non-field errors (400, 401, 403, 409, 429, network).
 * @used-by LoginPage, RegisterPage, RegisterOtpStep, ForgotPasswordPage
 * @spec docs/figma-auth-report.md §2–3
 */
import type { ComponentProps, ReactNode } from "react"
import { LoaderCircle } from "lucide-react"
import { cn } from "@/lib/utils"

type SubmitButtonProps = ComponentProps<"button"> & { loading?: boolean }

export function SubmitButton({ loading, disabled, className, children, ...props }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "flex h-10 w-full items-center justify-center gap-2.5 rounded-[10px] bg-brand-burgundy px-6 text-base leading-none font-normal text-(--b-on-primary) transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

export function FormAlert({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-[10px] bg-(--b-error-surface) px-4 py-2.5 text-center text-sm leading-snug font-light text-brand-burgundy",
        className,
      )}
    >
      {children}
    </div>
  )
}
