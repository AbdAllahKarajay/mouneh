/**
 * @hook useCountries, usePaymentMethods, useAvailability
 * @feature checkout
 * @purpose TanStack Query wrappers over checkoutApi reference data.
 * @rules Keys are prefixed with "checkout": Part A caches its own (filtered) payment methods under another key.
 *        Inactive countries and methods are dropped.
 * @used-by checkout steps
 */
import { useQuery } from "@tanstack/react-query"
import type { Id } from "@/shared/types/api"
import { checkoutApi } from "../api"

const active = <T extends { is_active: boolean }>(list: T[]) => list.filter((x) => x.is_active)

export function useCountries(enabled = true) {
  return useQuery({ queryKey: ["checkout", "countries"], queryFn: checkoutApi.countries, select: active, enabled })
}

export function usePaymentMethods() {
  return useQuery({ queryKey: ["checkout", "payment-methods"], queryFn: checkoutApi.paymentMethods, select: active })
}

export function useAvailability(productIds: Id[], enabled = true) {
  return useQuery({
    queryKey: ["checkout", "availability", ...productIds],
    queryFn: () => checkoutApi.availability(productIds),
    enabled,
  })
}
