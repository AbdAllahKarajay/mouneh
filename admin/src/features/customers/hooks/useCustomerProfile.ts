/**
 * @hook useCustomerProfile, useCustomerOrders, useCustomerSubscriptions, useCustomerHistoryAccess
 * @feature customers
 * @purpose Data for the customer profile page: the profile and the customer's paged orders and
 *          subscriptions (their pages live in the URL: `orders_page`, `subscriptions_page`).
 * @data customersApi. The page starts all three requests in parallel (same keys in the sections).
 * @rules - A history request runs only with customers.view_orders_subscriptions AND the key its
 *          endpoint requires (orders.view / subscriptions.view), so no 403 is provoked.
 *        - No UI logic; paging is server-side (5 rows).
 * @uses useListQuery, useUrlParam, queryKeys
 * @used-by CustomerProfilePage, CustomerOrdersSection, CustomerSubscriptionsSection
 */
import { useCallback, useMemo } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { customersApi } from "@/features/customers/api/customers.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { useUrlParam } from "@/shared/hooks/useListParams"
import { usePermission } from "@/shared/hooks/usePermission"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys, type QueryParams } from "@/shared/lib/query/query-keys"
import { parsePage } from "@/shared/lib/url/param-parsers"
import type { PaginationParams } from "@/shared/types/pagination"

export const PROFILE_LIST_PAGE_SIZE = 5
const DEFAULTS = { page: 1, limit: PROFILE_LIST_PAGE_SIZE }

export function useCustomerProfile(customerId: string | undefined) {
  return useApiQuery({
    queryKey: queryKeys.customers.detail(customerId ?? ""),
    queryFn: (signal) => customersApi.profile(customerId ?? "", signal),
    policy: QUERY_POLICY.detail,
    enabled: customerId !== undefined,
  })
}

export function useCustomerHistoryAccess() {
  const { can } = usePermission()
  const history = can(PERMISSIONS.customersViewOrdersSubscriptions)
  return {
    orders: history && can(PERMISSIONS.ordersView),
    subscriptions: history && can(PERMISSIONS.subscriptionsView),
  }
}

function usePageParam(name: string) {
  const [page, setPage] = useUrlParam<number>(name, parsePage, 1)
  const params = useMemo<PaginationParams>(() => ({ page: page ?? 1, limit: PROFILE_LIST_PAGE_SIZE }), [page])
  const correctPage = useCallback((next: number) => setPage(next, true), [setPage])
  return { page: params.page, params, setPage: (next: number) => setPage(next), correctPage }
}

export function useCustomerOrders(customerId: string) {
  const { orders: enabled } = useCustomerHistoryAccess()
  const { page, params, setPage, correctPage } = usePageParam("orders_page")
  const list = useListQuery({
    params,
    defaults: DEFAULTS,
    key: (normalized: QueryParams) => queryKeys.orders.customer(customerId, normalized),
    fetchPage: (paging, signal) => customersApi.orders(customerId, paging, signal),
    policy: QUERY_POLICY.list,
    correctPage,
    enabled,
  })
  return { ...list, page, setPage }
}

export function useCustomerSubscriptions(customerId: string) {
  const { subscriptions: enabled } = useCustomerHistoryAccess()
  const { page, params, setPage, correctPage } = usePageParam("subscriptions_page")
  const list = useListQuery({
    params,
    defaults: DEFAULTS,
    key: (normalized: QueryParams) => queryKeys.customers.subscriptions(customerId, normalized),
    fetchPage: (paging, signal) => customersApi.subscriptions(customerId, paging, signal),
    policy: QUERY_POLICY.detail,
    correctPage,
    enabled,
  })
  return { ...list, page, setPage }
}
