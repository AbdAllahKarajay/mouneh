/**
 * @page NotificationsPage
 * @feature notifications
 * @purpose In-app notifications inside the account: all / unread, grouped by day, read state and link to the order.
 * @rules - Texts come from the backend (Arabic). Icon and title depend on the notification type only.
 *        - Opening one marks it as read. «تعليم الكل كمقروء» covers the unread ones on this page (no bulk endpoint).
 *        - Subscription notifications open «اشتراكاتي» (Part A). Not designed in Figma: same cards as «طلباتي» (ط3).
 * @data shared/notifications
 * @used-by router (/account/notifications), header bell
 * @spec concept §3.9-هـ, §27 · swagger Notification
 */
import { useState } from "react"
import { Bell, BellRing, CalendarClock, CheckCheck, ChevronLeft, ChevronRight, CircleX, CreditCard, Package, PackageCheck, ShoppingBag, type LucideIcon } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { addDays, dayOf, formatDay, timeOf, today } from "@/shared/lib/format"
import { useMarkRead, useNotifications, useUnreadCount } from "@/shared/notifications/notifications"
import type { Notification, NotificationType } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { QueryGate } from "@/shared/ui/QueryGate"
import { NOTIFICATIONS_LABELS as L } from "../labels"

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
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [page, setPage] = useState(1)
  const list = useNotifications(page, PAGE_SIZE, unreadOnly)
  const unread = useUnreadCount()
  const markRead = useMarkRead()
  const navigate = useNavigate()

  const items = list.data?.data ?? []
  const unreadIds = items.filter((n) => n.status === "unread").map((n) => n.id)

  function open(n: Notification) {
    if (n.status === "unread") markRead.mutate([n.id])
    if (n.order_id) navigate(`/account/orders/${n.order_id}`)
    else if (n.subscription_id) navigate("/account/subscriptions")
  }

  const filter = (value: boolean) => {
    setUnreadOnly(value)
    setPage(1)
  }

  return (
    <section aria-labelledby="notifications-title" className="rounded-[22px] border border-(--b-stroke) bg-brand-cream/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id="notifications-title" className="flex items-center gap-3 text-2xl leading-none font-bold text-brand-burgundy">
            <Bell className="size-6" strokeWidth={1.6} aria-hidden="true" />
            {L.title}
          </h1>
          <p className="mt-3 text-base leading-tight font-light text-(--b-text-subtle)">{L.subtitle}</p>
        </div>
        <button
          type="button"
          disabled={unreadIds.length === 0 || markRead.isPending}
          onClick={() => markRead.mutate(unreadIds)}
          className="flex h-[42px] items-center gap-2 rounded-full border border-brand-burgundy px-4 text-sm leading-none font-light text-brand-burgundy outline-none transition-colors hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-40"
        >
          <CheckCheck className="size-4" aria-hidden="true" />
          {L.markAll}
        </button>
      </div>

      <div role="group" aria-label={L.filters} className="mt-5 flex gap-2.5">
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={unreadOnly === value}
            onClick={() => filter(value)}
            className="h-[41px] flex-1 rounded-[8px] bg-brand-sand px-3 text-base leading-none font-light outline-none transition-colors hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange aria-pressed:bg-brand-burgundy aria-pressed:text-brand-cream sm:max-w-[194px]"
          >
            {value ? `${L.unread}${unread ? ` (${unread})` : ""}` : L.all}
          </button>
        ))}
      </div>
      {markRead.isError && <FormAlert className="mt-3">{L.markError}</FormAlert>}

      <div className="mt-3">
        <QueryGate queries={[list]}>
          {() =>
            items.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-14 text-center">
                <span className="grid size-[63px] place-items-center rounded-full bg-brand-sand text-brand-burgundy">
                  <BellRing className="size-7" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <p className="text-lg font-light text-(--b-text-soft)">{unreadOnly ? L.emptyUnread : L.empty}</p>
              </div>
            ) : (
              <>
                {groupByDay(items).map(([day, group]) => (
                  <section key={day} aria-label={dayTitle(day)} className="mt-4 first:mt-0">
                    <h2 className="mb-2.5 text-sm leading-none font-light text-(--b-text-subtle)">{dayTitle(day)}</h2>
                    <ul className="flex flex-col gap-2.5">
                      {group.map((n) => (
                        <NotificationCard key={n.id} notification={n} onOpen={() => open(n)} />
                      ))}
                    </ul>
                  </section>
                ))}
                <Pages page={page} pages={list.data?.meta.total_pages ?? 1} onPage={setPage} />
              </>
            )
          }
        </QueryGate>
      </div>
    </section>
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
          "relative flex w-full items-center gap-3.5 rounded-[18px] border px-3.5 py-3 text-start outline-none transition-colors hover:border-brand-burgundy/50 focus-visible:ring-2 focus-visible:ring-brand-orange sm:px-[18px]",
          unread ? "border-brand-orange/60 bg-brand-cream" : "border-(--b-stroke) bg-(--b-surface)/60",
        )}
      >
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-[14px]", tone)}>
          <Icon className="size-6" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={cn("text-base leading-tight text-brand-burgundy", unread ? "font-bold" : "font-normal")}>{L.types[n.type]}</span>
            {n.order_id && (
              <span dir="ltr" className="text-sm font-light text-(--b-text-subtle)">
                #{n.order_id}
              </span>
            )}
            {unread && (
              <span className="flex items-center gap-1.5 text-xs font-light text-(--b-notice-text)">
                <span className="relative flex size-2">
                  <span aria-hidden="true" className="absolute inset-0 rounded-full bg-brand-orange motion-safe:animate-ping" />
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

const pageButton =
  "grid size-[34px] place-items-center rounded-[8px] border border-(--b-stroke) outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-40"

function Pages({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  if (pages <= 1) return null
  return (
    <nav aria-label={L.pages} className="mt-4 flex items-center justify-center gap-3 text-sm font-light">
      <button type="button" aria-label={L.previous} disabled={page <= 1} onClick={() => onPage(page - 1)} className={pageButton}>
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
      {L.pageOf(page, pages)}
      <button type="button" aria-label={L.next} disabled={page >= pages} onClick={() => onPage(page + 1)} className={pageButton}>
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
