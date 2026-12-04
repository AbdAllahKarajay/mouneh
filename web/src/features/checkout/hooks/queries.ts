/**
 * @hook useCountries, usePaymentMethods, useAvailability, useGrandmaImage
 * @feature checkout
 * @purpose TanStack Query wrappers over checkoutApi reference data.
 * @rules Keys are prefixed with "checkout": Part A caches its own (filtered) payment methods under another key.
 *        Inactive countries and methods are dropped.
 *        useGrandmaImage reads only image_url of GET /grandmas/{id} (the cart keeps id + name); "" = no picture.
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

/** Picture of the cart's grandma for «ملخص الطلب». A missing grandma (hidden, deleted) simply has no picture. */
export function useGrandmaImage(grandmaId: Id) {
  return useQuery({
    ...QUERY_POLICY.reference,
    queryKey: queryKeys.grandmaImage(grandmaId),
    queryFn: ({ signal }) => checkoutApi.grandma(grandmaId, signal).then((g) => g.image_url ?? "").catch(() => ""),
  })
}
