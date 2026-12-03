/**
 * @hook useAddresses, useSaveAddress, useRemoveAddress, useZones
 * @module shared/address
 * @purpose TanStack Query wrappers over addressApi; addresses are cached per user.
 * @rules useSaveAddress adds (no id) or updates (id); every change refetches the list, because setting a default or
 *        updating a used address also changes other rows.
 * @used-by features/checkout, features/account
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { QUERY_POLICY, queryKeys, toApiError } from "@/shared/api"
import { useAuth } from "@/shared/auth"
import type { Address, AddressInput, DeliveryZone, Id } from "@/shared/types/api"
import { addressApi } from "./address-api"

function useAddressesKey() {
  const { user } = useAuth()
  return queryKeys.addresses(user?.id)
}

export function useAddresses(enabled = true) {
  return useQuery({
    queryKey: useAddressesKey(),
    queryFn: ({ signal }) => addressApi.list(signal),
    enabled,
    ...QUERY_POLICY.account,
  })
}

export function useSaveAddress() {
  const client = useQueryClient()
  const key = useAddressesKey()
  return useMutation({
    mutationFn: ({ id, body }: { id?: Id; body: AddressInput }) =>
      id === undefined ? addressApi.add(body) : addressApi.update(id, body),
    onSuccess: (saved, { id }) => {
      client.setQueryData<Address[]>(key, (list = []) =>
        id === undefined ? [...list, saved] : list.map((a) => (a.id === id ? saved : a)),
      )
      return client.invalidateQueries({ queryKey: key })
    },
    onError: (err) => {
      // A refused zone means the cached zones are out of date.
      if (toApiError(err).isValidation) void client.invalidateQueries({ queryKey: queryKeys.zones })
    },
  })
}

export function useRemoveAddress() {
  const client = useQueryClient()
  const key = useAddressesKey()
  return useMutation({
    mutationFn: addressApi.remove,
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  })
}

const active = (zones: DeliveryZone[]) => zones.filter((z) => z.is_active)

export function useZones() {
  return useQuery({
    queryKey: queryKeys.zones,
    queryFn: ({ signal }) => addressApi.zones(signal),
    select: active,
    ...QUERY_POLICY.reference,
  })
}
