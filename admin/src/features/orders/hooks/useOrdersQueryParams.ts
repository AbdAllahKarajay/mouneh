/**
 * @hook useOrdersQueryParams
 * @feature orders
 * @purpose Keeps the unified orders table state (filters, sort, page) in the URL so it survives
 *          reloads, can be shared, and supports Contract C5 (`?customer=ID`).
 * @data Reads/writes URL search params; returns a typed OrdersQuery (Swagger GET /admin/orders).
 * @rules - Only the Swagger filters exist (no free-text search: §12 Q5).
 *        - Unknown or invalid values are ignored (never sent to the API).
 *        - Changing any filter resets to page 1. Page size: 20 by default (Swagger 1–100).
 * @used-by OrdersPage
 */
import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"

import type { OrdersQuery, OrdersSort } from "@/features/orders/types/order-api.types"
import {
  ORDER_STATUSES,
  ORDER_TYPES,
  PAYMENT_STATUSES,
  type OrderStatus,
  type OrderType,
  type PaymentStatus,
} from "@/features/orders/types/order.types"

export const ORDERS_PAGE_SIZES = [10, 20, 50] as const
export const ORDERS_SORTS: readonly OrdersSort[] = ["created_at_desc", "created_at_asc", "delivery_date", "prepare_start_date"]
const DEFAULT_LIMIT = 20
const DEFAULT_SORT: OrdersSort = "created_at_desc"

/** URL param names (stable public URLs; `customer` is Contract C5). */
const P = {
  page: "page",
  limit: "limit",
  customer: "customer",
  grandma: "grandma",
  type: "type",
  status: "status",
  payment: "payment",
  scheduled: "scheduled",
  gift: "gift",
  from: "from",
  to: "to",
  sort: "sort",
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
    sort: pick(params.get(P.sort), ORDERS_SORTS) ?? DEFAULT_SORT,
  }
  const customer = params.get(P.customer)?.trim()
  if (customer) q.customer_id = customer
  const grandma = params.get(P.grandma)?.trim()
  if (grandma) q.grandma_id = grandma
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
  return q
}

function serializeQuery(q: OrdersQuery): URLSearchParams {
  const out = new URLSearchParams()
  const set = (key: string, value: string | number | boolean | undefined) => {
    if (value !== undefined && value !== "") out.set(key, String(value))
  }
  if (q.page > 1) set(P.page, q.page)
  if (q.limit !== DEFAULT_LIMIT) set(P.limit, q.limit)
  if (q.sort && q.sort !== DEFAULT_SORT) set(P.sort, q.sort)
  set(P.customer, q.customer_id)
  set(P.grandma, q.grandma_id)
  set(P.type, q.order_type)
  set(P.status, q.status)
  set(P.payment, q.payment_status)
  set(P.scheduled, q.is_scheduled)
  set(P.gift, q.is_gift)
  set(P.from, q.date_from)
  set(P.to, q.date_to)
  return out
}

export function useOrdersQueryParams() {
  const [params, setParams] = useSearchParams()
  const query = useMemo(() => parseQuery(params), [params])

  const apply = useCallback(
    (change: (current: OrdersQuery) => OrdersQuery) =>
      setParams((prev) => serializeQuery(change(parseQuery(prev))), { replace: true }),
    [setParams]
  )

  const updateFilters = useCallback(
    (update: OrdersFilterUpdate) => apply((current) => ({ ...current, ...update, page: 1 })),
    [apply]
  )
  const setPage = useCallback((page: number) => apply((current) => ({ ...current, page })), [apply])
  const setLimit = useCallback((limit: number) => apply((current) => ({ ...current, limit, page: 1 })), [apply])
  const resetFilters = useCallback(
    () => apply((current) => ({ page: 1, limit: current.limit, sort: current.sort })),
    [apply]
  )

  const hasFilters = Boolean(
    query.customer_id ||
      query.grandma_id ||
      query.order_type ||
      query.status ||
      query.payment_status ||
      query.is_scheduled !== undefined ||
      query.is_gift !== undefined ||
      query.date_from ||
      query.date_to
  )

  return { query, updateFilters, setPage, setLimit, resetFilters, hasFilters }
}
