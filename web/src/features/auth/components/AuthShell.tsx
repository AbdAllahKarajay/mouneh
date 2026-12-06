/**
 * @component AuthShell
 * @feature auth
 * @purpose Shared site navigation above the authentication form and patterned brand panel.
 * @data title, optional description, body (children) and action (button + footer), all inside the 438px form.
 * @rules - 1440×810 frame: panel 670px, form 438px at 155px from the edge, block 479px high centered vertically.
 *        - The action block is pinned so the button sits at the same height on every screen; `className` carries the
 *          per-screen title offset. Below lg the panel is hidden (no mobile design, ف8) and the dashboard login logo
 *          (admin BrandLogo, same SVG file) sits above the title instead, its cream wordmark recolored burgundy.
 *        - The navbar sits outside the form so navigation controls cannot submit it.
 * @uses Navbar, b-tokens.css
 * @used-by LoginPage, RegisterPage, RegisterOtpStep, ForgotPasswordPage
 * @spec Figma Auth/* · docs/figma-auth-report.md
 */
import "@/shared/styles/motion.css"
import type { ComponentProps, ReactNode } from "react"
import "@/shared/styles/b-tokens.css"
import { cn } from "@/lib/utils"
import { Navbar } from "@/layouts/Navbar"
import logoSvg from "../assets/logo.svg?raw"

type AuthShellProps = Pick<ComponentProps<"form">, "onSubmit" | "noValidate"> & {
  title: string
  /** Title offset of the screen inside the 479px block, e.g. "lg:pt-[18px]". */
  className?: string
  /** Identifies the visible recovery step so its entrance replays. */
  motionKey?: string
  children: ReactNode
  action: ReactNode
}

export function AuthShell({ title, className, motionKey, children, action, onSubmit, noValidate }: AuthShellProps) {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="grid flex-1 bg-(--b-surface) lg:grid-cols-[minmax(0,770fr)_minmax(0,670fr)]">
        <form onSubmit={onSubmit} noValidate={noValidate} className="flex items-center px-5 py-10 lg:ps-[155px] lg:pe-10">
          <div key={motionKey} className={cn("m-enter mx-auto flex w-full max-w-[438px] flex-col lg:mx-0 lg:min-h-[479px]", className)}>
            <span
              role="img"
              aria-label="مونة الجدّات"
              className="mb-8 h-16 self-center lg:hidden [&_svg]:block [&_svg]:h-full [&_svg]:w-auto [&_svg>g:last-of-type_.cls-1]:fill-brand-burgundy!"
              // Trusted local asset bundled at build time (copied unchanged from admin/src/assets/brand/logo.svg).
              // `!`: the SVG brings its own unlayered <style>, which beats any Tailwind layer otherwise.
              dangerouslySetInnerHTML={{ __html: logoSvg }}
            />
            <h1 className="text-2xl leading-[30px] font-bold text-brand-burgundy">{title}</h1>
            <div className="mt-[26px]">{children}</div>
            <div className="mt-auto pt-[26px] lg:min-h-[117px]">{action}</div>
          </div>
        </form>
        <div
          aria-hidden="true"
          className="hidden items-center justify-center bg-brand-burgundy bg-[url(/images/profile-pattern.webp)] bg-repeat lg:flex"
        >
          <img src="/images/logo-mouneh-vertical.png" alt="" width={181} height={236} />
        </div>
      </main>
    </div>
  )
}
