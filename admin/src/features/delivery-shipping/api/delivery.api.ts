/**
 * @service deliveryApi
 * @feature delivery-shipping
 * @purpose Local delivery zones: list, create, update, activate / deactivate.
 * @data Uses DeliveryZone contracts (PROPOSED, docs/api-contracts/delivery-shipping.md).
 * @rules No UI logic. Fees are Backend values; nothing is computed here.
 *        Delivery days / periods / holidays are not implemented until their contract exists (Q12).
 * @uses apiRequest, DELIVERY_SHIPPING_ENDPOINTS
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
 * @used-by DeliveryShippingPage (via ManagedListSection)
 */
import { DELIVERY_SHIPPING_ENDPOINTS as E } from "@/features/delivery-shipping/api/delivery-shipping.endpoints"
import type {
  DeliveryZone,
  DeliveryZoneInput,
  DeliveryZonesQuery,
  DeliveryZonesResponse,
  SetActiveRequest,
} from "@/features/delivery-shipping/types/delivery-shipping.types"
import { deliveryPreviewApi } from "@/preview/sources/delivery-shipping.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"

const deliveryHttpApi = {
  listZones(query: DeliveryZonesQuery, signal?: AbortSignal) {
    return apiRequest<DeliveryZonesResponse>({ method: "GET", url: E.zones, params: query, signal })
  },
  createZone(input: DeliveryZoneInput) {
    return apiRequest<DeliveryZone>({ method: "POST", url: E.zones, data: input })
  },
  updateZone(zoneId: string, input: DeliveryZoneInput) {
    return apiRequest<DeliveryZone>({ method: "PUT", url: E.zone(zoneId), data: input })
  },
  setZoneActive(zoneId: string, body: SetActiveRequest) {
    return apiRequest<DeliveryZone>({ method: "PATCH", url: E.zoneActive(zoneId), data: body })
  },
}

export type DeliveryApi = typeof deliveryHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const deliveryApi: DeliveryApi = PREVIEW_DATA_ENABLED ? deliveryPreviewApi : deliveryHttpApi
