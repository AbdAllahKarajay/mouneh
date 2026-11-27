/**
 * @types managed-entity
 * @feature delivery-shipping
 * @purpose Common shape of the three settings lists (zones, countries, companies) so one
 *          list/form component serves all of them.
 * @rules Mirrors DeliveryZone / ShippingCountry (with fee) and ShippingCompany (no fee).
 * @used-by ManagedListSection, EntityFormDialog, DeliveryShippingPage
 */
import type { SetActiveRequest } from "@/features/delivery-shipping/types/delivery-shipping.types"
import type { MoneyAmount } from "@/shared/types/common"
import type { PaginatedResponse, PaginationParams } from "@/shared/types/pagination"

export type ManagedEntity = {
  id: string
  name: string
  active: boolean
  fee?: MoneyAmount
}

export type ManagedEntityInput = {
  name: string
  active: boolean
  fee?: MoneyAmount
}

export type ManagedEntityApi<T extends ManagedEntity> = {
  list: (query: PaginationParams, signal: AbortSignal) => Promise<PaginatedResponse<T>>
  create: (input: ManagedEntityInput) => Promise<T>
  update: (id: string, input: ManagedEntityInput) => Promise<T>
  setActive: (id: string, body: SetActiveRequest) => Promise<T>
}
