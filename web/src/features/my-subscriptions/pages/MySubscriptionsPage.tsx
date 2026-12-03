/**
 * @page MySubscriptionsPage
 * @feature my-subscriptions
 * @purpose «اشتراكاتي»: current / past tabs with counters and subscription cards (two per page as drawn).
 * @rules Tab and page live in the URL (?tab=past&page=). Pending payment counts as current.
 * @data useMySubscriptions (lists), useSubscriptions (details of the visible cards, for the next delivery)
 * @used-by router (/account/subscriptions)
 * @spec concept §3.9-د · Figma «الحساب الشخصي(اشتراكاتي)» (الحالية، السابقة)
 */
import { ChevronLeft, Package } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { ASSETS } from "@/lib/assets"
import type { Subscription } from "@/shared/types/api"
import { Pagination } from "@/shared/ui/Pagination"
import { QueryGate } from "@/shared/ui/QueryGate"
import { useMySubscriptions, useSubscriptions, type SubscriptionTab } from "../api"
import { SubscriptionBadge, SubscriptionDates, SubscriptionProgress } from "../components/SubscriptionParts"
import { LIST_LABELS as L, PLAN_TYPE_LABELS } from "../labels"

const PAGE_SIZE = 2
const TABS: SubscriptionTab[] = ["current", "past"]

export function MySubscriptionsPage() {
  const [params, setParams] = useSearchParams()
  const tab: SubscriptionTab = params.get("tab") === "past" ? "past" : "current"
  const subscriptions = useMySubscriptions()
  const list = subscriptions.byTab[tab]
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Number(params.get("page")) || 1))
  const visible = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const details = useSubscriptions(visible.map((s) => s.id))

  const show = (next: SubscriptionTab, nextPage = 1) =>
    setParams({ ...(next === "past" && { tab: next }), ...(nextPage > 1 && { page: String(nextPage) }) })

  return (
    <>
      <h1 className="flex items-center gap-3 text-[22px] leading-none font-bold text-brand-burgundy">
        <Package className="size-8" strokeWidth={1.5} aria-hidden="true" />
        {L.title}
      </h1>
      <p className="mt-3 text-base leading-none font-light text-(--b-text-subtle)">{L.subtitle}</p>

      <div role="group" aria-label={L.filters} className="mt-6 flex gap-2 rounded-[14px] border border-(--b-stroke) bg-brand-cream p-2">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === tab}
            onClick={() => show(item)}
            className="min-h-[41px] flex-1 rounded-[8px] bg-brand-sand px-2 text-sm leading-tight font-light outline-none transition-colors hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange aria-pressed:bg-brand-burgundy aria-pressed:text-brand-cream sm:text-base"
          >
            {L.tabs[item]}
            {!subscriptions.isPending && !subscriptions.isError && ` (${subscriptions.byTab[item].length})`}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <QueryGate queries={[subscriptions]}>
          {() =>
            visible.length === 0 ? (
              <div className="flex flex-col items-center gap-5 rounded-[20px] border border-(--b-stroke) bg-brand-cream py-14 text-center">
                <p className="text-lg font-light text-(--b-text-soft)">{L.empty[tab]}</p>
                <Link
                  to="/subscriptions"
                  className="grid h-[46px] place-items-center rounded-[10px] bg-brand-burgundy px-8 text-base font-light text-(--b-on-primary) outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange"
                >
                  {L.browse}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex flex-col gap-6">
                  {visible.map((s) => (
                    <SubscriptionCard key={s.id} subscription={s} details={details[s.id]} />
                  ))}
                </ul>
                <div className="mt-7 flex justify-center">
                  <Pagination label={L.pages} page={page} pages={pages} onPage={(next) => show(tab, next)} />
                </div>
              </>
            )
          }
        </QueryGate>
      </div>
    </>
  )
}

function SubscriptionCard({ subscription: s, details }: { subscription: Subscription; details: Subscription | undefined }) {
  return (
    <li className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-4 sm:px-[18px] sm:py-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg leading-tight font-bold text-brand-burgundy">{s.plan.name}</h2>
          <p className="mt-2.5 text-base leading-none font-light text-(--b-text-subtle)">{PLAN_TYPE_LABELS[s.plan.plan_type]}</p>
        </div>
        <SubscriptionBadge status={s.status} />
      </div>
      <div className="mt-4 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
        <img
          src={s.plan.image_url ?? s.plan.box.images[0]?.image_url ?? ASSETS.subscriptionBox}
          alt=""
          className="h-40 w-full shrink-0 rounded-[12px] bg-brand-sand object-cover sm:h-[125px] sm:w-[174px]"
        />
        <SubscriptionDates subscription={s} details={details} />
      </div>
      <div className="mt-4 flex flex-col items-stretch gap-4 md:flex-row md:items-center">
        <SubscriptionProgress subscription={details ?? s} />
        <Link
          to={`/account/subscriptions/${s.id}`}
          className="flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-full border border-brand-burgundy px-6 text-sm leading-none font-light text-brand-burgundy outline-none transition-colors hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {L.view}
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </li>
  )
}
