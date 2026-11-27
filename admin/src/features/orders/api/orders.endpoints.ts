/**
 * @config ORDERS_ENDPOINTS
 * @feature orders
 * @purpose Orders endpoint paths (relative to VITE_API_BASE_URL).
 * @rules PROPOSED, not confirmed by the Backend (docs/api-contracts/orders.md, §15 Q10).
 *        Change paths here only.
 * @used-by orders.api.ts, orders-lookups.api.ts
 */
const id = (value: string) => encodeURIComponent(value)

export const ORDERS_ENDPOINTS = {
  list: "/admin/orders",
  details: (orderId: string) => `/admin/orders/${id(orderId)}`,
  approve: (orderId: string) => `/admin/orders/${id(orderId)}/approve`,
  reject: (orderId: string) => `/admin/orders/${id(orderId)}/reject`,
  status: (orderId: string) => `/admin/orders/${id(orderId)}/status`,
  ship: (orderId: string) => `/admin/orders/${id(orderId)}/ship`,
  cancel: (orderId: string) => `/admin/orders/${id(orderId)}/cancel`,
  /**
   * Shipping companies lookup for the ship action. Same endpoint as the delivery-shipping
   * feature (docs/api-contracts/delivery-shipping.md); repeated here as a path only because
   * features must not import each other.
   */
  shippingCompanies: "/admin/shipping-companies",
} as const
