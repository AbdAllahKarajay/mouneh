/**
 * @service ordersLookupsApi
 * @feature orders
 * @purpose Read-only lookups the orders actions need (active shipping companies for ADM-23).
 * @rules Uses the shipping companies contract as-is; no copy of delivery-shipping logic.
 * @uses apiRequest, ORDERS_ENDPOINTS
 * @used-by ShipOrderDialog
 */
import { ORDERS_ENDPOINTS as E } from "@/features/orders/api/orders.endpoints"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ID } from "@/shared/types/common"
import type { PaginatedResponse } from "@/shared/types/pagination"

export type ShippingCompanyOption = { id: ID; name: string; active: boolean }

export const ordersLookupsApi = {
  activeShippingCompanies(signal?: AbortSignal) {
    return apiRequest<PaginatedResponse<ShippingCompanyOption>>({
      method: "GET",
      url: E.shippingCompanies,
      params: { page: 1, limit: 100, active: true },
      signal,
    })
  },
}
