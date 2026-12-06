/**
 * @module shared/address/mock-data
 * @purpose The mock customer's addresses (dev only), shared by the checkout and account MSW handlers.
 */
import type { Address } from "@/shared/types/api"

const stamp = "2026-11-01T10:00:00Z"

export const mockAddresses: Address[] = [
  { id: "1", delivery_zone_id: "1", city_id: "1", city: "دمشق", street: "شارع الجلاء", access_details: "بناء 7", phone: "+963944123456", is_default: true, created_at: stamp, updated_at: stamp },
  { id: "2", delivery_zone_id: "2", city_id: "1", city: "دمشق", street: "شارع الشهداء", phone: "+963944123456", is_default: false, created_at: stamp, updated_at: stamp },
]
