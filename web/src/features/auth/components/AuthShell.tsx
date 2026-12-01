/**
 * @component AuthShell
 * @feature auth
 * @purpose Two-panel auth card from Figma: form column (start/right in RTL) + burgundy patterned brand panel (end/left).
 * @data Static; renders children in the form column.
 * @rules Full-screen page without Header/Footer (Farah 2026-12-01, ف12): the card is centered in the viewport.
 *        Desktop (lg+) matches Figma (form 655px wide, 111px gap to the panel, 122px to the card edge, top 88px).
 *        Below lg the brand panel is hidden and the form takes the full width (no mobile design yet, ف8).
 * @uses b-tokens.css
 * @used-by LoginPage, RegisterPage
 * @spec Figma auth/لوغ ان, auth/إنشاء حساب · docs/figma-auth-report.md §1–2
 */
import type { ReactNode } from "react"
import "@/shared/styles/b-tokens.css"
import { ASSETS } from "@/lib/assets"
import { AUTH_LABELS } from "../labels"

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-svh items-center px-4 py-8 lg:px-8 lg:py-10">
      <div className="mx-auto grid w-full max-w-[1440px] overflow-hidden rounded-[32px] bg-(--b-surface) lg:grid-cols-[minmax(0,888fr)_minmax(0,552fr)]">
        <div className="px-5 py-10 sm:px-10 lg:ps-[122px] lg:pe-[111px] lg:pt-[88px] lg:pb-[88px]">
          <div className="mx-auto w-full max-w-[655px] lg:mx-0">{children}</div>
        </div>
        <div
          aria-hidden="true"
          className="hidden items-center justify-center bg-brand-burgundy bg-[url(/images/bg.png)] bg-repeat lg:flex"
        >
          <img src={ASSETS.logoLight} alt={AUTH_LABELS.brandAlt} className="w-[70%] max-w-[285px]" />
        </div>
      </div>
    </main>
  )
}
