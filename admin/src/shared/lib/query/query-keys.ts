/**
 * @module queryKeys
 * @feature shared
 * @purpose The only place that builds TanStack Query keys. Key = [resource, scope, normalized params].
 * @rules - Params are normalized first (normalizeParams): empty and default values dropped, keys
 *          sorted, so the same filters always give the same key.
 *        - Invalidation uses the shortest prefix that covers what changed, never the whole cache.
 * @used-by feature hooks, reference-data, useListQuery, useAppMutation callers
 */
export type QueryParams = Readonly<Record<string, unknown>>

/** Drops empty values and values equal to `defaults`, and sorts the keys. */
export function normalizeParams(params: object, defaults: object = {}): QueryParams {
  const fallback = defaults as Record<string, unknown>
  const entries = Object.entries(params)
    .filter(([key, value]) => value !== undefined && value !== null && value !== "" && value !== fallback[key])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  return Object.fromEntries(entries)
}

export const queryKeys = {
  dashboard: () => ["dashboard"] as const,
  orders: {
    /** Every orders list: the table, and the orders inside a customer profile. */
    lists: () => ["orders", "list"] as const,
    list: (params: QueryParams) => ["orders", "list", "table", params] as const,
    customer: (customerId: string, params: QueryParams) => ["orders", "list", "customer", customerId, params] as const,
    detail: (orderId: string) => ["orders", "detail", orderId] as const,
  },
  customers: {
    list: (params: QueryParams) => ["customers", "list", params] as const,
    detail: (customerId: string) => ["customers", "detail", customerId] as const,
    subscriptions: (customerId: string, params: QueryParams) => ["customers", "subscriptions", customerId, params] as const,
  },
  categories: () => ["categories"] as const,
  seasons: () => ["seasons"] as const,
  products: {
    lists: () => ["products", "list"] as const,
    list: (params: QueryParams) => ["products", "list", params] as const,
    detail: (productId: string) => ["products", "detail", productId] as const,
  },
  grandmas: {
    lists: () => ["grandmas", "list"] as const,
    list: (params: QueryParams) => ["grandmas", "list", params] as const,
    details: () => ["grandmas", "detail"] as const,
    detail: (grandmaId: string) => ["grandmas", "detail", grandmaId] as const,
    options: () => ["grandmas", "options"] as const,
    allOptions: () => ["grandmas", "options", "all"] as const,
    publicOptions: () => ["grandmas", "options", "public"] as const,
    products: () => ["grandmas", "products"] as const,
    productsOf: (grandmaId: string) => ["grandmas", "products", grandmaId] as const,
    voiceMessages: (grandmaId: string) => ["grandmas", "voice-messages", grandmaId] as const,
  },
  boxes: {
    lists: () => ["boxes", "list"] as const,
    list: (params: QueryParams) => ["boxes", "list", params] as const,
    detail: (boxId: string) => ["boxes", "detail", boxId] as const,
  },
  admins: {
    lists: () => ["admins", "list"] as const,
    list: (params: QueryParams) => ["admins", "list", params] as const,
    options: () => ["admins", "options"] as const,
  },
  permissions: () => ["permissions"] as const,
  activityLog: (params: QueryParams) => ["activity-log", params] as const,
}
