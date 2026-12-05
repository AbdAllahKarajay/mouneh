/**
 * @component Pagination
 * @module shared/ui
 * @purpose Figma numbered pagination (34px squares, radius 12 since the 2026-12-05 Figma update, current = burgundy); hidden for a single page.
 * @used-by OrdersPage, MySubscriptionsPage, NotificationsPage
 * @spec Figma «طلباتي»، «اشتراكاتي»
 */
import { ChevronLeft, ChevronRight } from "lucide-react"

const pageButton =
  "grid size-[34px] place-items-center rounded-[12px] border border-(--b-stroke) text-sm text-brand-ink outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-40 aria-[current=page]:border-brand-burgundy aria-[current=page]:bg-brand-burgundy aria-[current=page]:text-brand-cream"

type PaginationProps = { label: string; page: number; pages: number; onPage: (page: number) => void }

export function Pagination({ label, page, pages, onPage }: PaginationProps) {
  if (pages <= 1) return null
  const numbers = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => Math.abs(n - page) <= 2 || n === 1 || n === pages)
  return (
    <nav aria-label={label} className="flex items-center gap-2">
      <button type="button" aria-label="الصفحة السابقة" disabled={page <= 1} onClick={() => onPage(page - 1)} className={pageButton}>
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
      {numbers.map((n) => (
        <button key={n} type="button" aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)} className={pageButton}>
          {n}
        </button>
      ))}
      <button type="button" aria-label="الصفحة التالية" disabled={page >= pages} onClick={() => onPage(page + 1)} className={pageButton}>
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
