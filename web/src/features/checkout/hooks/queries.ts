/**
 * @hook useAddresses, useAddAddress, useZones, useCountries, usePaymentMethods, useAvailability
 * @feature checkout
 * @purpose TanStack Query wrappers over checkoutApi reference data.
 * @rules Keys are prefixed with "checkout": Part A caches its own (filtered) payment methods under another key.
 *        Inactive zones, countries and methods are dropped. Addresses are cached per user.
 * @used-by checkout steps
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/shared/auth"
import type { Address, Id } from "@/shared/types/api"
import { checkoutApi } from "../api"

const active = <T extends { is_active: boolean }>(list: T[]) => list.filter((x) => x.is_active)

function useAddressesKey() {
  const { user } = useAuth()
  return ["checkout", "addresses", user?.id] as const
}

export function useAddresses(enabled = true) {
  return useQuery({ queryKey: useAddressesKey(), queryFn: checkoutApi.addresses, enabled })
}

export function useAddAddress() {
  const client = useQueryClient()
  const key = useAddressesKey()
  return useMutation({
    mutationFn: checkoutApi.addAddress,
    onSuccess: (address) => client.setQueryData<Address[]>(key, (list = []) => [...list, address]),
  })
}

export function useZones() {
  return useQuery({ queryKey: ["checkout", "zones"], queryFn: checkoutApi.zones, select: active })
}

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
