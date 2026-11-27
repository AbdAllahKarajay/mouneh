/**
 * @config ORDERS_ENDPOINTS
 * @feature orders
 * @purpose Orders endpoint paths (relative to VITE_API_BASE_URL).
 * @rules PROPOSED, not confirmed by the Backend (docs/api-contracts/orders.md, §15 Q10).
 *        Change paths here only.
 * @used-by orders.api.ts
 */
export const ORDERS_ENDPOINTS = {
  list: "/admin/orders",
  details: (orderId: string) => `/admin/orders/${encodeURIComponent(orderId)}`,
} as const
