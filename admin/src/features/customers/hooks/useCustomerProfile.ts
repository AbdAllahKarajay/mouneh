/**
 * @hook useCustomerProfile, useCustomerOrders, useCustomerSubscriptions
 * @feature customers
 * @purpose Data for the customer profile page: the profile itself and the customer's paged
 *          orders and subscriptions.
 * @data customersApi through useApiQuery. The list hooks are used only by sections rendered
 *       for admins with customers.view_orders_subscriptions.
 * @rules No UI logic; paging is server-side (page size 5 inside the profile).
 * @uses customersApi, useApiQuery
 * @used-by CustomerProfilePage, CustomerOrdersSection, CustomerSubscriptionsSection
 */
import { useCallback, useState } from "react"

import { customersApi } from "@/features/customers/api/customers.api"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

export const PROFILE_LIST_PAGE_SIZE = 5

export function useCustomerProfile(customerId: string | undefined) {
  const fetcher = useCallback((signal: AbortSignal) => customersApi.profile(customerId ?? "", signal), [customerId])
  return useApiQuery(customerId ? `customer:${customerId}` : null, fetcher)
}

function usePagedCustomerList<T>(
  name: string,
  customerId: string,
  load: (customerId: string, paging: { page: number; limit: number }, signal: AbortSignal) => Promise<T>
) {
  const [page, setPage] = useState(1)
  const fetcher = useCallback(
    (signal: AbortSignal) => load(customerId, { page, limit: PROFILE_LIST_PAGE_SIZE }, signal),
    [load, customerId, page]
  )
  const result = useApiQuery(`customer:${customerId}:${name}:${page}`, fetcher, {
    keepPreviousData: true,
  })
  return { ...result, page, setPage }
}

export function useCustomerOrders(customerId: string) {
  return usePagedCustomerList("orders", customerId, customersApi.orders)
}

export function useCustomerSubscriptions(customerId: string) {
  return usePagedCustomerList("subscriptions", customerId, customersApi.subscriptions)
}
