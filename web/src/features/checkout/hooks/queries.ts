/**
 * @hook useCountries, usePaymentMethods, useAvailability
 * @feature checkout
 * @purpose TanStack Query wrappers over checkoutApi reference data.
 * @rules Keys are prefixed with "checkout": Part A caches its own (filtered) payment methods under another key.
 *        Inactive countries and methods are dropped.
 * @used-by checkout steps
 */
import { useQuery } from "@tanstack/react-query"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import type { Id } from "@/shared/types/api"
import { checkoutApi } from "../api"

const active = <T extends { is_active: boolean }>(list: T[]) => list.filter((x) => x.is_active)

export function useCountries(enabled = true) {
  return useQuery({
    ...QUERY_POLICY.reference,
    queryKey: queryKeys.countries,
    queryFn: ({ signal }) => checkoutApi.countries(signal),
    select: active,
    enabled,
  })
}

export function usePaymentMethods() {
  return useQuery({
    ...QUERY_POLICY.reference,
    queryKey: queryKeys.paymentMethods,
    queryFn: ({ signal }) => checkoutApi.paymentMethods(signal),
    select: active,
  })
}

export function useAvailability(productIds: Id[], enabled = true) {
  return useQuery({
    ...QUERY_POLICY.availability,
    queryKey: queryKeys.availability(productIds),
    queryFn: ({ signal }) => checkoutApi.availability(productIds, signal),
    enabled,
  })
}
