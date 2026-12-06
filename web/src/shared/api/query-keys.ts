/**
 * @module shared/api/query-keys
 * @purpose Every Part B query key. Private keys carry the user id, so two accounts can never share a cache entry.
 * @rules normalizeParams drops empty values and sorts the names: the same filters always give the same key.
 *        Invalidate the narrowest key that changed (e.g. orders.lists, orders.one).
 * @used-by shared and feature hooks
 */
type UserId = string | undefined
type Params = Record<string, string | number | boolean | null | undefined>

export function normalizeParams(params: Params): Params {
  return Object.fromEntries(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== "")
      .sort(([a], [b]) => a.localeCompare(b)),
  )
}

export const queryKeys = {
  zones: ["zones"] as const,
  /** Zones of one city (GET /delivery-zones?city_id=), under "zones" so a refused zone refreshes them too. */
  cityZones: (cityId: string) => ["zones", "city", cityId] as const,
  cities: ["cities"] as const,
  countries: ["checkout", "countries"] as const,
  shippingCities: (countryId: string) => ["checkout", "countries", countryId, "cities"] as const,
  paymentMethods: ["checkout", "payment-methods"] as const,
  availability: (productIds: string[]) => ["checkout", "availability", ...[...productIds].sort()] as const,
  payment: (id: string | null, user: UserId) => ["checkout", "payment", user, id] as const,
  /** Invalidate both public product details and listings when stock changes. */
  products: ["product"] as const,
  product: (id: string) => ["product", "detail", id] as const,
  pausedProducts: ["product-search-pending"] as const,
  pausedGrandmas: ["grandma-search-pending"] as const,
  productList: (params: Params) => ["product", "list", normalizeParams(params)] as const,
  productPage: (params: Params) => ["product", "page", normalizeParams(params)] as const,
  grandma: (id: string) => ["grandmas", "detail", id] as const,
  grandmaList: (params: Params) => ["grandmas", "list", normalizeParams(params)] as const,
  grandmaPage: (params: Params) => ["grandmas", "page", normalizeParams(params)] as const,
  categories: ["categories"] as const,
  seasons: ["seasons"] as const,
  plans: ["subscription-plans"] as const,
  plan: (id: string) => ["subscription-plan", id] as const,
  me: (user: UserId) => ["me", user] as const,
  addresses: (user: UserId) => ["addresses", user] as const,
  orders: {
    all: (user: UserId) => ["orders", user] as const,
    lists: (user: UserId) => ["orders", user, "list"] as const,
    list: (user: UserId, params: Params) => ["orders", user, "list", normalizeParams(params)] as const,
    one: (user: UserId, id: string) => ["orders", user, "one", id] as const,
  },
  notifications: {
    all: (user: UserId) => ["notifications", user] as const,
    list: (user: UserId, params: Params) => ["notifications", user, "list", normalizeParams(params)] as const,
    unread: (user: UserId) => ["notifications", user, "unread"] as const,
  },
  subscriptions: {
    all: (user: UserId) => ["my-subscriptions", user] as const,
    list: (user: UserId, status: string) => ["my-subscriptions", user, "list", status] as const,
    one: (user: UserId, id: string) => ["my-subscriptions", user, "one", id] as const,
  },
}
