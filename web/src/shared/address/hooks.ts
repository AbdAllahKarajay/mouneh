/**
 * @hook useAddresses, useSaveAddress, useRemoveAddress, useZones
 * @module shared/address
 * @purpose TanStack Query wrappers over addressApi; addresses are cached per user.
 * @rules useSaveAddress adds (no id) or updates (id); every change refetches the list, because setting a default or
 *        updating a used address also changes other rows.
 * @used-by features/checkout, features/account
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/shared/auth"
import type { Address, AddressInput, DeliveryZone, Id } from "@/shared/types/api"
import { addressApi } from "./address-api"

function useAddressesKey() {
  const { user } = useAuth()
  return ["addresses", user?.id] as const
}

export function useAddresses(enabled = true) {
  return useQuery({ queryKey: useAddressesKey(), queryFn: addressApi.list, enabled })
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
  return useQuery({ queryKey: ["zones"], queryFn: addressApi.zones, select: active })
}
