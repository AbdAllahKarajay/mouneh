import { Archive, CalendarDays, Clock, Package } from "lucide-react"
import type { BoxFact } from "../data"

const icons = {
  preparation: Clock,
  scheduling: CalendarDays,
  storage: Archive,
  stock: Package,
}

export function BoxFacts({ facts }: { facts: readonly BoxFact[] }) {
  if (facts.length === 0) return null

  return (
    <dl className="grid grid-cols-3 gap-2 font-sans">
      {facts.map(({ kind, label, value }) => {
        const Icon = icons[kind]
        return (
          <div key={kind} className="flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-lg border border-[#dfceb2] bg-brand-cream px-2 py-2 text-center">
            <dt className="flex flex-col items-center gap-1.5 text-base leading-none font-bold text-brand-olive">
              <Icon aria-hidden="true" className="size-6" />
              {label}
            </dt>
            <dd className="text-base leading-none font-light text-brand-ink wrap-anywhere">{value}</dd>
          </div>
        )
      })}
    </dl>
  )
}
