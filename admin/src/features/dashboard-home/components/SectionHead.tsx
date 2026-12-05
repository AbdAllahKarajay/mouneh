/**
 * @component SectionHead
 * @feature dashboard-home
 * @purpose Title row of a home section, like the website's sections (web SectionTitle + «عرض الكل»): a large
 *          regular-weight ink title and, at the end, a light text link to the full page.
 * @props id (for aria-labelledby), title, link? ({ to, label }).
 * @used-by AttentionBoard, UpcomingTimeline, DashboardHomePage (latest orders)
 */
import { Link } from "react-router-dom"

export function SectionHead({ id, title, link }: { id: string; title: string; link?: { to: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 id={id} className="text-[22px] leading-tight font-normal text-[var(--brand-dark-brown)]">
        {title}
      </h2>
      {link && (
        <Link
          to={link.to}
          className="rounded-md text-base font-light text-[var(--brand-text-soft)] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {link.label}
        </Link>
      )}
    </div>
  )
}
