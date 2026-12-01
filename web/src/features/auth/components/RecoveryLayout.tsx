/**
 * @component RecoveryShell, RecoveryCard
 * @feature auth
 * @purpose Figma "فورغيت باسوورد" frame: --b-surface page card (radius 32) with the page title at the top start,
 *          and the centered brand-cream card (443 wide, radius 16) that holds each step.
 * @rules Full-screen page without Header/Footer (ف12), centered in the viewport.
 *        Title Bold 36 burgundy, top 65 / start 110 on desktop. Card title Bold 36 burgundy centered,
 *        description Light 18 --b-text-soft centered. Content width 360 inside the card.
 * @uses b-tokens.css
 * @used-by ForgotPasswordPage
 * @spec Figma auth/فورغيت باسوورد (1440×738) + ">" card (443) · docs/figma-auth-report.md §5
 */
import type { ReactNode } from "react"
import "@/shared/styles/b-tokens.css"
import { cn } from "@/lib/utils"

export function RecoveryShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-svh items-center px-4 py-8 lg:px-8 lg:py-10">
      <div className="mx-auto flex min-h-[600px] w-full max-w-[1440px] flex-col rounded-[32px] bg-(--b-surface) px-5 pt-10 pb-12 sm:px-10 lg:min-h-[738px] lg:ps-[110px] lg:pe-[110px] lg:pt-[65px]">
        <h1 className="text-4xl leading-[45px] font-bold text-brand-burgundy">{title}</h1>
        <div className="flex flex-1 items-center justify-center py-10">{children}</div>
      </div>
    </main>
  )
}

type RecoveryCardProps = {
  title: string
  description: string
  icon?: ReactNode
  children: ReactNode
  className?: string
}

export function RecoveryCard({ title, description, icon, children, className }: RecoveryCardProps) {
  return (
    <div
      className={cn(
        "w-full max-w-[443px] rounded-[16px] border border-brand-sand/60 bg-brand-cream px-6 py-10 sm:px-[41px]",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-3 text-center">
        {icon}
        <h2 className="text-4xl leading-[45px] font-bold text-brand-burgundy">{title}</h2>
        <p className="text-lg leading-[22px] font-light text-(--b-text-soft)">{description}</p>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  )
}

/** Compact card input box (Figma: 52px, radius 10, 1px brand-orange border, brand-cream fill, padding 14/16). */
export const CARD_INPUT_BOX = "h-[52px] rounded-[10px] border border-brand-orange bg-brand-cream"
