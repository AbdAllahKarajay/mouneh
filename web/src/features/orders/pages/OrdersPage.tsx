/**
 * @page OrdersPage
 * @feature orders
 * @purpose «طلباتي»: status tabs with counters, order cards and pagination (3 per page as drawn).
 * @rules Tab and page live in the URL (?tab=&page=). OrderSummary has no picture, so the card image depends on the order
 *        type, and no period, so only the date is shown (ط2).
 * @data GET /orders?status_group
 * @used-by router (/account/orders)
 * @spec concept §3.9-ج · Figma «الحساب الشخصي(طلباتي)»
 */
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { dayOf, formatMoney, formatNumericDay } from "@/shared/lib/format"
import type { OrderSummary, OrderType } from "@/shared/types/api"
import { QueryGate } from "@/shared/ui/QueryGate"
import type { StatusGroup } from "../api"
import { PaymentBadge, StatusBadge } from "../components/badges"
import { PAGE_SIZE, STATUS_GROUPS, useOrderCounts, useOrders } from "../hooks/queries"
import { ORDERS_LABELS as L, typeLabel } from "../labels"

const IMAGES: Record<OrderType, string> = {
  regular: ASSETS.mounehBox,
  shipping: ASSETS.giftBasketPickles,
  event: ASSETS.hospitalityTable,
}

export function OrdersPage() {
  const [params, setParams] = useSearchParams()
  const group = STATUS_GROUPS.find((g) => g === params.get("tab")) ?? "all"
  const page = Math.max(1, Number(params.get("page")) || 1)
  const counts = useOrderCounts()
  const orders = useOrders(group, page)

  const show = (tab: StatusGroup, nextPage = 1) =>
    setParams({ ...(tab !== "all" && { tab }), ...(nextPage > 1 && { page: String(nextPage) }) })

  return (
    <section aria-labelledby="orders-title" className="rounded-[22px] border border-(--b-stroke) bg-brand-cream/60 p-4 sm:p-5">
      <h1 id="orders-title" className="flex items-center gap-3 text-2xl leading-none font-bold text-brand-burgundy">
        <ShoppingBag className="size-6" strokeWidth={1.6} aria-hidden="true" />
        {L.title}
      </h1>
      <p className="mt-3 text-base leading-none font-light text-(--b-text-subtle)">{L.subtitle}</p>

      <div role="group" aria-label={L.filters} className="mt-5 grid grid-cols-2 gap-2.5 sm:flex">
        {STATUS_GROUPS.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={tab === group}
            onClick={() => show(tab)}
            className="h-[41px] rounded-[8px] bg-brand-sand px-3 text-base leading-none font-light outline-none transition-colors hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange aria-pressed:bg-brand-burgundy aria-pressed:text-brand-cream sm:max-w-[194px] sm:flex-1"
          >
            {L.tabs[tab]}
            {counts[tab] !== undefined && ` (${counts[tab]})`}
          </button>
        ))}
      </div>

      <div className="mt-2.5">
        <QueryGate queries={[orders]}>
          {() => {
            const { data, meta } = orders.data!
            if (data.length === 0) {
              return (
                <div className="flex flex-col items-center gap-5 py-14 text-center">
                  <p className="text-lg font-light text-(--b-text-soft)">{L.empty}</p>
                  <Link
                    to="/products"
                    className="grid h-[46px] place-items-center rounded-[10px] bg-brand-burgundy px-8 text-base font-light text-(--b-on-primary) outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange"
                  >
                    {L.browse}
                  </Link>
                </div>
              )
            }
            const from = (page - 1) * PAGE_SIZE + 1
            return (
              <>
                <ul className={cn("flex flex-col gap-3 transition-opacity", orders.isPlaceholderData && "opacity-60")}>
                  {data.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-light text-(--b-text-subtle)">
                  <p>{L.range(from, from + data.length - 1, meta.total)}</p>
                  <Pagination page={page} pages={meta.total_pages} onPage={(next) => show(group, next)} />
                  <p className="max-sm:hidden">{L.perPage(PAGE_SIZE)}</p>
                </div>
              </>
            )
          }}
        </QueryGate>
      </div>
    </section>
  )
}

const cell = "flex min-w-0 flex-col items-center justify-center gap-2.5 text-center lg:border-s lg:border-(--b-stroke) lg:px-3"

function OrderCard({ order }: { order: OrderSummary }) {
  return (
    <li className="grid grid-cols-2 items-center gap-x-3 gap-y-5 rounded-[18px] border border-(--b-stroke) bg-brand-cream p-3 lg:grid-cols-[110px_1.15fr_1.1fr_1.25fr_1.15fr_auto]">
      <div className="flex flex-col items-center gap-2 max-lg:col-span-2 max-lg:flex-row max-lg:justify-between">
        <StatusBadge status={order.status} type={order.order_type} className="text-center" />
        <img
          src={IMAGES[order.order_type]}
          alt=""
          className="h-[76px] w-full rounded-[12px] bg-brand-sand object-cover max-lg:order-first max-lg:w-[108px]"
        />
      </div>
      <Cell label={L.number}>
        <span dir="ltr" className="text-base font-normal text-brand-burgundy">
          #{order.id}
        </span>
        <span className="text-xs font-light text-(--b-text-subtle)">{L.onDate(formatNumericDay(dayOf(order.created_at)))}</span>
      </Cell>
      <Cell label={L.type}>
        <span className="text-base leading-tight font-normal">{typeLabel(order)}</span>
      </Cell>
      <Cell label={L.total}>
        <span className="text-base font-bold whitespace-nowrap text-brand-burgundy">{formatMoney(order.total_amount)}</span>
        <PaymentBadge status={order.payment_status} />
      </Cell>
      <Cell label={order.order_type === "shipping" ? L.sendDate : L.deliveryDate}>
        <span className="text-base font-normal">
          {order.delivery_date && order.status !== "cancelled" ? formatNumericDay(order.delivery_date) : "—"}
        </span>
      </Cell>
      <div className="max-lg:col-span-2 lg:border-s lg:border-(--b-stroke) lg:ps-3">
        <Link
          to={`/account/orders/${order.id}`}
          className="flex h-[46px] items-center justify-center gap-2 rounded-full border border-brand-burgundy px-3.5 text-sm leading-none font-light whitespace-nowrap text-brand-burgundy outline-none transition-colors hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {L.view}
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </li>
  )
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={cell}>
      <span className="text-xs leading-none font-light text-(--b-text-subtle)">{label}</span>
      {children}
    </div>
  )
}

const pageButton =
  "grid size-[34px] place-items-center rounded-[8px] border border-(--b-stroke) text-sm text-brand-ink outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-40 aria-[current=page]:border-brand-burgundy aria-[current=page]:bg-brand-burgundy aria-[current=page]:text-brand-cream"

function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  if (pages <= 1) return null
  const numbers = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => Math.abs(n - page) <= 2 || n === 1 || n === pages)
  return (
    <nav aria-label={L.pages} className="flex items-center gap-2">
      <button type="button" aria-label={L.previous} disabled={page <= 1} onClick={() => onPage(page - 1)} className={pageButton}>
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
      {numbers.map((n) => (
        <button key={n} type="button" aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)} className={pageButton}>
          {n}
        </button>
      ))}
      <button type="button" aria-label={L.next} disabled={page >= pages} onClick={() => onPage(page + 1)} className={pageButton}>
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
