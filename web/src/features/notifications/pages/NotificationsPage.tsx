/**
 * @page NotificationsPage
 * @feature notifications
 * @purpose In-app notifications, a page of its own opened from the header bell: all / unread, grouped by day, read state and link to the order.
 * @rules - Texts come from the backend (Arabic). Icon and title depend on the notification type only.
 *        - Motion: the cards come in one after another when the page, tab or page number changes (not on a refetch); a
 *          read card changes color smoothly; the «جديد» dot rings twice then stays still.
 *        - Opening one marks it as read. «تعليم الكل كمقروء» covers the unread ones on this page (no bulk endpoint);
 *          it is a light text action at the end of the first day heading, shown only while this page has unread ones
 *          (list-header bulk action, as in PatternFly / Courier notification centers), so the tabs keep a row of their own.
 *        - Subscription notifications open «اشتراكاتي» (Part A). Not designed in Figma: built from the site's cards, title and banner.
 *        Not in the account menu (Farah, 2026-12-03), although concept §3.9-هـ lists it inside the account.
 *        Filter and page live in the URL (?status=unread&page=).
 * @data shared/notifications
 * @used-by router (/notifications), header bell
 * @spec concept §3.9-هـ, §27 · swagger Notification
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import {
  BellRing,
  CalendarClock,
  CheckCheck,
  ChevronLeft,
  CircleX,
  CreditCard,
  Package,
  PackageCheck,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { cn } from "@/lib/utils"
import { addDays, dayOf, formatDay, timeOf, today } from "@/shared/lib/format"
import { useMarkRead, useNotifications, useUnreadCount } from "@/shared/notifications/notifications"
import type { Notification, NotificationType } from "@/shared/types/api"
import { Pagination } from "@/shared/ui/Pagination"
import { FormAlert } from "@/shared/ui/feedback"
import { QueryGate } from "@/shared/ui/QueryGate"
import { FilterTabs } from "@/shared/ui/FilterTabs"
import { NOTIFICATIONS_LABELS as L } from "../labels"
import { NotificationsSkeleton } from "../components/NotificationsSkeleton"

const PAGE_SIZE = 10

const TYPES: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  order_status_changed: { icon: ShoppingBag, tone: "bg-brand-sand text-brand-burgundy" },
  payment_requested: { icon: CreditCard, tone: "bg-(--b-notice) text-(--b-notice-text)" },
  order_rejected: { icon: CircleX, tone: "bg-brand-burgundy/12 text-brand-burgundy" },
  subscription_delivery_upcoming: { icon: CalendarClock, tone: "bg-(--b-notice) text-(--b-notice-text)" },
  subscription_activated: { icon: PackageCheck, tone: "bg-brand-olive/18 text-brand-olive" },
  subscription_ended: { icon: Package, tone: "bg-brand-sand text-(--b-text-soft)" },
}

export function NotificationsPage() {
  const [params, setParams] = useSearchParams()
  const unreadOnly = params.get("status") === "unread"
  const page = Math.max(1, Math.trunc(Number(params.get("page"))) || 1)
  const list = useNotifications(page, PAGE_SIZE, unreadOnly)
  const unread = useUnreadCount()
  const markRead = useMarkRead()
  const navigate = useNavigate()

  const items = list.data?.data ?? []
  const unreadIds = items.filter((n) => n.status === "unread").map((n) => n.id)

  function open(n: Notification) {
    if (n.status === "unread") markRead.mutate([n.id])
    if (n.order_id) navigate(`/account/orders/${n.order_id}`)
    else if (n.subscription_id) navigate(`/account/subscriptions/${n.subscription_id}`)
  }

  const show = (unreadFilter: boolean, nextPage = 1) =>
    setParams({ ...(unreadFilter && { status: "unread" }), ...(nextPage > 1 && { page: String(nextPage) }) }, { preventScrollReset: true })

  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) pb-14">
      <Container className="m-enter max-w-[1080px] pt-6 lg:pt-12">
        <header className="relative flex min-h-[110px] items-center gap-5 overflow-hidden md:min-h-[155px]">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-sand text-brand-burgundy md:size-[108px]">
            <BellRing className="size-7 md:size-10" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="relative z-10 min-w-0">
            <h1 id="notifications-title" className="text-[32px] leading-tight font-bold text-brand-burgundy md:text-[40px]">
              {L.title}
            </h1>
            <p className="mt-2 text-base leading-tight font-light text-(--b-text-subtle) md:text-lg">
              {unread ? L.unreadSubtitle(unread) : L.subtitle}
            </p>
          </div>
          <img
            src="/images/account-banner.webp"
            alt=""
            className="absolute end-0 top-0 hidden h-full w-[550px] object-cover object-left md:block"
            width={1095}
            height={307}
          />
        </header>

        <section
          aria-labelledby="notifications-title"
          className="mt-5 rounded-[22px] border border-(--b-stroke) bg-brand-cream/60 p-4 sm:p-5"
        >
          <FilterTabs
            label={L.filters}
            items={[false, true] as const}
            value={unreadOnly}
            onChange={(value) => show(value)}
            render={(value) => (value ? `${L.unread}${unread ? ` (${unread})` : ""}` : L.all)}
          />
          {markRead.isError && <FormAlert className="mt-3">{L.markError}</FormAlert>}

          <div className="mt-3">
            <QueryGate queries={[list]} skeleton={<NotificationsSkeleton />}>
              {() =>
                items.length === 0 ? (
                  <div key={String(unreadOnly)} className="m-enter flex flex-col items-center gap-4 py-14 text-center">
                    <span className="grid size-[63px] place-items-center rounded-full bg-brand-sand text-brand-burgundy">
                      <BellRing className="size-7" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <p className="text-lg font-light text-(--b-text-soft)">{unreadOnly ? L.emptyUnread : L.empty}</p>
                  </div>
                ) : (
                  <div key={`${unreadOnly}-${page}`}>
                    {groupByDay(items).map(([day, group], index) => (
                      <section key={day} aria-label={dayTitle(day)} className="mt-4 first:mt-0">
                        <div className="mb-2.5 flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                          <h2 className="text-sm leading-none font-light text-(--b-text-subtle)">{dayTitle(day)}</h2>
                          {index === 0 && unreadIds.length > 0 && (
                            <button
                              type="button"
                              disabled={markRead.isPending}
                              onClick={() => markRead.mutate(unreadIds)}
                              className="flex min-h-8 items-center gap-1.5 rounded-sm px-1 text-sm leading-none font-normal text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50"
                            >
                              <CheckCheck className="size-4" aria-hidden="true" />
                              {L.markAll}
                            </button>
                          )}
                        </div>
                        <ul className="m-stagger flex flex-col gap-2.5">
                          {group.map((n) => (
                            <NotificationCard key={n.id} notification={n} onOpen={() => open(n)} />
                          ))}
                        </ul>
                      </section>
                    ))}
                    <div className="mt-5 flex justify-center">
                      <Pagination label={L.pages} page={page} pages={list.data?.meta.total_pages ?? 1} onPage={(next) => show(unreadOnly, next)} />
                    </div>
                  </div>
                )
              }
            </QueryGate>
          </div>
        </section>
      </Container>
    </div>
  )
}

function groupByDay(items: Notification[]): [string, Notification[]][] {
  const groups = new Map<string, Notification[]>()
  for (const n of items) {
    const day = dayOf(n.created_at)
    groups.set(day, [...(groups.get(day) ?? []), n])
  }
  return [...groups]
}

function dayTitle(day: string): string {
  if (day === today()) return L.today
  if (day === addDays(today(), -1)) return L.yesterday
  return formatDay(day)
}

function NotificationCard({ notification: n, onOpen }: { notification: Notification; onOpen: () => void }) {
  const { icon: Icon, tone } = TYPES[n.type] ?? TYPES.order_status_changed
  const unread = n.status === "unread"
  const linked = Boolean(n.order_id || n.subscription_id)
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "m-press relative flex w-full items-center gap-3.5 rounded-[18px] border px-3.5 py-3 text-start outline-none duration-300 hover:border-brand-burgundy/50 focus-visible:ring-2 focus-visible:ring-brand-orange sm:px-[18px]",
          unread ? "border-brand-orange/60 bg-brand-cream" : "border-(--b-stroke) bg-(--b-surface)/60",
        )}
      >
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-[14px]", tone)}>
          <Icon className="size-6" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={cn("text-base leading-tight text-brand-burgundy", unread ? "font-bold" : "font-normal")}>
              {L.types[n.type]}
            </span>
            {n.order_id && (
              <span dir="ltr" className="text-sm font-light text-(--b-text-subtle)">
                #{n.order_id}
              </span>
            )}
            {unread && (
              <span className="flex items-center gap-1.5 text-xs font-light text-(--b-notice-text)">
                <span className="relative flex size-2">
                  <span aria-hidden="true" className="m-ping-twice absolute inset-0 rounded-full bg-brand-orange" />
                  <span className="relative size-2 rounded-full bg-brand-orange" />
                </span>
                {L.new}
              </span>
            )}
          </span>
          <span className="mt-1.5 block text-sm leading-snug font-light wrap-anywhere text-(--b-text-soft)">{n.message}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 self-stretch text-xs font-light text-(--b-text-subtle) max-sm:flex-col max-sm:justify-between">
          <time dateTime={n.created_at} className="whitespace-nowrap">
            {timeOf(n.created_at)}
          </time>
          {linked && <ChevronLeft className="size-4 text-brand-burgundy" aria-hidden="true" />}
        </span>
      </button>
    </li>
  )
}
