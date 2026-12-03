/**
 * @service addressApi
 * @module shared/address
 * @purpose My addresses CRUD and delivery zones (used by checkout and the account page).
 * @rules PUT may answer a different id (the old row is kept for past orders), so callers use the returned address.
 * @used-by shared/address/hooks
 * @spec swagger /me/addresses, /me/addresses/{addressId}, /delivery-zones
 */
import { apiRequest } from "@/shared/api"
import { request } from "@/api/contract"
import { listDeliveryZones } from "@/features/checkout/api"
import type { Address, AddressInput, Id } from "@/shared/types/api"

export const addressApi = {
  list: (signal?: AbortSignal) => apiRequest<Address[]>({ url: "/me/addresses", signal }),
  add: (body: AddressInput) => apiRequest<Address>({ method: "POST", url: "/me/addresses", data: body }),
  get: (id: Id, signal?: AbortSignal) =>
    request<"getMyAddress">("get", `/me/addresses/${encodeURIComponent(id)}`, { signal, authenticated: true }),
  update: (id: Id, body: AddressInput) =>
    apiRequest<Address>({ method: "PUT", url: `/me/addresses/${id}`, data: body }),
  remove: (id: Id) => apiRequest<void>({ method: "DELETE", url: `/me/addresses/${id}` }),
  zones: listDeliveryZones,
}
