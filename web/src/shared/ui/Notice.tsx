/**
 * @component Notice
 * @module shared/ui
 * @purpose Figma tinted information box (olive / orange / sand).
 * @used-by checkout steps, AddressForm
 */
import "@/shared/styles/b-tokens.css"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type NoticeProps = { tone: "olive" | "orange" | "sand"; className?: string; role?: "status" | "alert"; children: ReactNode }

export function Notice({ tone, className, role, children }: NoticeProps) {
  return (
    <p
      role={role}
      className={cn(
        "rounded-[14px] px-[18px] py-3.5 text-base leading-snug font-light",
        tone === "olive" && "border border-brand-olive/25 bg-brand-olive/18 text-brand-olive",
        tone === "orange" && "border border-brand-orange/40 bg-(--b-notice) text-(--b-notice-text)",
        tone === "sand" && "bg-brand-sand text-(--b-text-soft)",
        className,
      )}
    >
      {children}
    </p>
  )
}
