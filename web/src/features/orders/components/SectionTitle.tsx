/**
 * @component SectionTitle
 * @feature orders
 * @purpose Burgundy card heading with its icon.
 * @used-by OrderTracking, InfoCards, OrderDetailsPage
 * @spec Figma «تفاصيل طلبي»
 */
import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type SectionTitleProps = { id?: string; icon: LucideIcon; large?: boolean; children: ReactNode }

export function SectionTitle({ id, icon: Icon, large, children }: SectionTitleProps) {
  return (
    <h2
      id={id}
      className={cn("flex items-center gap-3 leading-tight font-bold text-brand-burgundy", large ? "text-[22px]" : "text-lg font-normal")}
    >
      <Icon className="size-6 shrink-0" strokeWidth={1.6} aria-hidden="true" />
      {children}
    </h2>
  )
}
