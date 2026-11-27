/**
 * @hook useOrdersQueryParams
 * @feature orders
 * @purpose Keeps the unified orders table state (filters, search, sort, page) in the URL so it
 *          survives reloads, can be shared, and supports Contract 5 (`?customer=ID`).
 * @data Reads/writes URL search params; returns a typed OrdersQuery.
 * @rules - Unknown or invalid values are ignored (never sent to the API).
 *        - Changing any filter resets to page 1.
 *        - Updates are computed from the latest URL (functional), so setters are stable.
 *        - Page size: 20 by default (pagination contract §15 Q9 still provisional).
 *        - Filtered views pass `fixed` filters and a `defaultSort` (ADM-22).
 * @used-by OrdersPage
 */
import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"

import type { OrdersQuery, OrdersSortField } from "@/features/orders/types/order-api.types"
import {
  ORDER_STATUSES,
  ORDER_TYPES,
  PAYMENT_STATUSES,
  type OrderStatus,
  type OrderType,
  type PaymentStatus,
} from "@/features/orders/types/order.types"
import type { SortDirection } from "@/shared/types/pagination"

export const ORDERS_PAGE_SIZES = [10, 20, 50] as const
const DEFAULT_LIMIT = 20
const SORT_FIELDS: readonly OrdersSortField[] = ["created_at", "delivery_date", "prepare_start_date"]

/** URL param names (stable public URLs; `customer` is Contract 5). */
const P = {
  page: "page",
  limit: "limit",
  search: "q",
  customer: "customer",
  type: "type",
  status: "status",
  payment: "payment",
  scheduled: "scheduled",
  gift: "gift",
  from: "from",
  to: "to",
  sortBy: "sort",
  sortDir: "dir",
} as const

export type OrdersFilterUpdate = Partial<Omit<OrdersQuery, "page" | "limit">>

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : undefined
}

function positiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function bool(value: string | null): boolean | undefined {
  return value === "true" ? true : value === "false" ? false : undefined
}

function isoDate(value: string | null): string | undefined {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined
}

function parseQuery(params: URLSearchParams): OrdersQuery {
  const limitValue = positiveInt(params.get(P.limit), DEFAULT_LIMIT)
  const q: OrdersQuery = {
    page: positiveInt(params.get(P.page), 1),
    limit: (ORDERS_PAGE_SIZES as readonly number[]).includes(limitValue) ? limitValue : DEFAULT_LIMIT,
  }
  const search = params.get(P.search)?.trim()
  if (search) q.search = search
  const customer = params.get(P.customer)?.trim()
  if (customer) q.customer_id = customer
  const type = pick<OrderType>(params.get(P.type), ORDER_TYPES)
  if (type) q.order_type = type
  const status = pick<OrderStatus>(params.get(P.status), ORDER_STATUSES)
  if (status) q.status = status
  const payment = pick<PaymentStatus>(params.get(P.payment), PAYMENT_STATUSES)
  if (payment) q.payment_status = payment
  const scheduled = bool(params.get(P.scheduled))
  if (scheduled !== undefined) q.is_scheduled = scheduled
  const gift = bool(params.get(P.gift))
  if (gift !== undefined) q.is_gift = gift
  const from = isoDate(params.get(P.from))
  if (from) q.date_from = from
  const to = isoDate(params.get(P.to))
  if (to) q.date_to = to
  const sortBy = pick<OrdersSortField>(params.get(P.sortBy), SORT_FIELDS)
  if (sortBy) {
    q.sort_by = sortBy
    q.sort_dir = params.get(P.sortDir) === "asc" ? "asc" : "desc"
  }
  return q
}

function serializeQuery(q: OrdersQuery): URLSearchParams {
  const out = new URLSearchParams()
  const set = (key: string, value: string | number | boolean | undefined) => {
    if (value !== undefined && value !== "") out.set(key, String(value))
  }
  if (q.page > 1) set(P.page, q.page)
  if (q.limit !== DEFAULT_LIMIT) set(P.limit, q.limit)
  set(P.search, q.search)
  set(P.customer, q.customer_id)
  set(P.type, q.order_type)
  set(P.status, q.status)
  set(P.payment, q.payment_status)
  set(P.scheduled, q.is_scheduled)
  set(P.gift, q.is_gift)
  set(P.from, q.date_from)
  set(P.to, q.date_to)
  set(P.sortBy, q.sort_by)
  if (q.sort_by) set(P.sortDir, q.sort_dir)
  return out
}

export type OrdersViewQueryOptions = {
  /** Filters fixed by a filtered view (ADM-22); they override the URL and are never written to it. */
  fixed?: Partial<OrdersQuery>
  /** Sort used when the URL has none. */
  defaultSort?: { by: OrdersSortField; dir: SortDirection }
}

export function useOrdersQueryParams({ fixed, defaultSort }: OrdersViewQueryOptions = {}) {
  const [params, setParams] = useSearchParams()
  const urlQuery = useMemo(() => {
    const parsed = parseQuery(params)
    // Values fixed by the view are not user filters.
    for (const key of Object.keys(fixed ?? {}) as (keyof OrdersQuery)[]) delete parsed[key]
    return parsed
  }, [params, fixed])

  const query = useMemo<OrdersQuery>(() => {
    const sorted =
      !urlQuery.sort_by && defaultSort
        ? { ...urlQuery, sort_by: defaultSort.by, sort_dir: defaultSort.dir }
        : urlQuery
    return { ...sorted, ...fixed }
  }, [urlQuery, fixed, defaultSort])

  const apply = useCallback(
    (change: (current: OrdersQuery) => OrdersQuery | null) =>
      setParams(
        (prev) => {
          const next = change(parseQuery(prev))
          return next ? serializeQuery(next) : prev
        },
        { replace: true }
      ),
    [setParams]
  )

  const updateFilters = useCallback(
    (update: OrdersFilterUpdate) => apply((current) => ({ ...current, ...update, page: 1 })),
    [apply]
  )

  /** No-op when the search text did not change (keeps the current page). */
  const setSearch = useCallback(
    (text: string) =>
      apply((current) => {
        const search = text.trim() || undefined
        return search === current.search ? null : { ...current, search, page: 1 }
      }),
    [apply]
  )

  const setSorting = useCallback(
    (sortBy: OrdersSortField | undefined, sortDir: SortDirection | undefined) =>
      apply((current) => ({ ...current, sort_by: sortBy, sort_dir: sortBy ? sortDir : undefined, page: 1 })),
    [apply]
  )

  const setPage = useCallback((page: number) => apply((current) => ({ ...current, page })), [apply])

  const setLimit = useCallback(
    (limit: number) => apply((current) => ({ ...current, limit, page: 1 })),
    [apply]
  )

  const resetFilters = useCallback(
    () =>
      apply((current) => ({
        page: 1,
        limit: current.limit,
        sort_by: current.sort_by,
        sort_dir: current.sort_dir,
      })),
    [apply]
  )

  const hasFilters = Boolean(
    urlQuery.search ||
      urlQuery.customer_id ||
      urlQuery.order_type ||
      urlQuery.status ||
      urlQuery.payment_status ||
      urlQuery.is_scheduled !== undefined ||
      urlQuery.is_gift !== undefined ||
      urlQuery.date_from ||
      urlQuery.date_to
  )

  return { query, updateFilters, setSearch, setSorting, setPage, setLimit, resetFilters, hasFilters }
}
