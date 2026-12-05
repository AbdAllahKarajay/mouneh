/**
 * @component OrderSection
 * @feature orders
 * @purpose Titled card used by every block of the order details page (thin wrapper over SectionCard).
 * @props title, icon, children, className.
 * @uses SectionCard
 * @used-by OrderDetailsPage
 */
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { SectionCard } from "@/shared/components/section-card/SectionCard"

export function OrderSection(props: { title: string; icon: LucideIcon; children: ReactNode; className?: string }) {
  return <SectionCard {...props} />
}
