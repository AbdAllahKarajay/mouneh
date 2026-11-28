/**
 * @service ordersLookupsApi
 * @feature orders
 * @purpose Read-only lookups the orders actions need (active shipping companies for ADM-23).
 * @rules Uses the shipping companies contract as-is; no copy of delivery-shipping logic.
 * @uses apiRequest, ORDERS_ENDPOINTS
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
 * @used-by ShipOrderDialog
 */
import { ORDERS_ENDPOINTS as E } from "@/features/orders/api/orders.endpoints"
import { ordersLookupsPreviewApi } from "@/preview/sources/orders.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ID } from "@/shared/types/common"
import type { PaginatedResponse } from "@/shared/types/pagination"

export type ShippingCompanyOption = { id: ID; name: string; active: boolean }

const ordersLookupsHttpApi = {
  activeShippingCompanies(signal?: AbortSignal) {
    return apiRequest<PaginatedResponse<ShippingCompanyOption>>({
      method: "GET",
      url: E.shippingCompanies,
      params: { page: 1, limit: 100, active: true },
      signal,
    })
  },
}

export type OrdersLookupsApi = typeof ordersLookupsHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const ordersLookupsApi: OrdersLookupsApi = PREVIEW_DATA_ENABLED ? ordersLookupsPreviewApi : ordersLookupsHttpApi
