export const ROUTES = {
  product: (id: string) => `/products/${id}`,
  grandma: (id: string) => `/grandmas/${id}`,
  box: (id: string) => `/products/boxes/${id}`,
} as const