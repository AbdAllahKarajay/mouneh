/**
 * @service addressApi
 * @module shared/address
 * @purpose My addresses CRUD and delivery zones (used by checkout and the account page).
 * @rules PUT may answer a different id (the old row is kept for past orders), so callers use the returned address.
 * @used-by shared/address/hooks
 * @spec swagger /me/addresses, /me/addresses/{addressId}, /delivery-zones
 */
import { apiRequest } from "@/shared/api"
import type { Address, AddressInput, DeliveryZone, Id } from "@/shared/types/api"

export const addressApi = {
  list: (signal?: AbortSignal) => apiRequest<Address[]>({ url: "/me/addresses", signal }),
  add: (body: AddressInput) => apiRequest<Address>({ method: "POST", url: "/me/addresses", data: body }),
  update: (id: Id, body: AddressInput) =>
    apiRequest<Address>({ method: "PUT", url: `/me/addresses/${id}`, data: body }),
  remove: (id: Id) => apiRequest<void>({ method: "DELETE", url: `/me/addresses/${id}` }),
  zones: (signal?: AbortSignal) => apiRequest<DeliveryZone[]>({ url: "/delivery-zones", signal }),
}
