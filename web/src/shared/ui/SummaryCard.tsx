/**
 * @component SummaryCard
 * @module shared/ui
 * @purpose Shell of the «ملخص السلة» / «ملخص الطلب» side card: burgundy header on a cream body, radius 20.
 * @used-by CartSummary, CheckoutSummary
 * @spec Figma «السلة»، «إتمام الطلب»
 */
import "@/shared/styles/b-tokens.css"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type SummaryCardProps = { title: string; children: ReactNode; className?: string }

export function SummaryCard({ title, children, className }: SummaryCardProps) {
  return (
    <aside
      aria-label={title}
      className={cn("relative overflow-hidden rounded-[20px] border border-(--b-stroke) bg-brand-cream", className)}
    >
      <h2 className="bg-brand-burgundy px-6 py-6 text-[28px] leading-none font-normal text-brand-cream">{title}</h2>
      {children}
    </aside>
  )
}
