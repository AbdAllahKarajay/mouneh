/**
 * @component SubmitButton, FormAlert
 * @feature auth
 * @purpose Figma primary button (50px, radius 10, burgundy, Bold 20 white) with a loading state,
 *          and the error box from the Figma forgot-password popup (--b-error-surface, Light 16 burgundy).
 * @rules Loading = disabled + spinner (no loading design yet, ف5). FormAlert is used for non-field errors
 *        (401, 403, 409, 400 INVALID_OTP, 429, network).
 * @used-by LoginPage, RegisterPage, OtpDialog
 * @spec docs/figma-auth-report.md §2–3, ف5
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
        "flex h-[50px] w-full items-center justify-center gap-2.5 rounded-[10px] bg-brand-burgundy px-6 py-2.5 text-xl leading-none font-bold text-(--b-on-primary) transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

export function FormAlert({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-[10px] bg-(--b-error-surface) px-4 py-3.5 text-center text-base leading-snug font-light text-brand-burgundy",
        className,
      )}
    >
      {children}
    </div>
  )
}
