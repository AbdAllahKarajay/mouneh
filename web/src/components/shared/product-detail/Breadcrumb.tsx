import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"

export type Crumb = { label: string; to?: string }

export function Breadcrumb({ items, className }: { items: readonly Crumb[]; className?: string }) {
  return (
    <nav aria-label="مسار التنقل">
      <ol className={cn("flex flex-wrap items-center gap-1.5 text-base leading-none font-normal text-[#766452]", className)}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              {isLast || !item.to ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="text-brand-burgundy"
                >
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="hover:underline">
                  {item.label}
                </Link>
              )}
              {!isLast && <span aria-hidden="true">/</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
