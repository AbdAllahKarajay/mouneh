/**
 * @config ORDERS_ENDPOINTS
 * @feature orders
 * @purpose Orders endpoint paths (relative to VITE_API_BASE_URL), Swagger v3.0.0.
 * @rules Change paths here only. `grandmas` is a read-only lookup of Part A data for the filter.
 * @used-by orders.api.ts
 */
const id = (value: string) => encodeURIComponent(value)

export const ORDERS_ENDPOINTS = {
  list: "/admin/orders",
  details: (orderId: string) => `/admin/orders/${id(orderId)}`,
  approve: (orderId: string) => `/admin/orders/${id(orderId)}/approve`,
  reject: (orderId: string) => `/admin/orders/${id(orderId)}/reject`,
  status: (orderId: string) => `/admin/orders/${id(orderId)}/status`,
  cancel: (orderId: string) => `/admin/orders/${id(orderId)}/cancel`,
  shipment: (orderId: string) => `/admin/orders/${id(orderId)}/shipment`,
  refunds: (orderId: string) => `/admin/orders/${id(orderId)}/refunds`,
  grandmas: "/admin/grandmas",
} as const
