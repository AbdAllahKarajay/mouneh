import type { Schemas } from "@/api/contract"

export type OrderChannel = "regular" | "shipping" | "events"

export const CHANNEL_ORDER: readonly OrderChannel[] = [
  "regular",
  "shipping",
  "events",
]

export const CHANNEL_LABELS: Record<OrderChannel, string> = {
  regular: "شراء عادي",
  shipping: "شحن خارجي",
  events: "للمناسبات",
}

export type ChannelAvailability = Record<OrderChannel, boolean>

export type DetailFact = { label: string; value: string }

export type CatalogDetailFact = DetailFact & {
  kind: "preparation" | "scheduling" | "storage" | "stock"
}

export type DetailGrandma = { id: string; name: string; image?: string }

export type DetailSummaryData = {
  badge?: string
  name: string
  grandma: DetailGrandma
  rating?: number
  reviewsCount?: number
  price: number
  unit: string
  description: string
  facts: readonly DetailFact[]
}

export type DetailImage = { src: string; alt: string }

export function isPurchasable({ status, availability }: Schemas["Product"]) {
  return status === "active" && (availability === "available" || availability === "made_to_order")
}

export function formatPrice(value: number, currency = "SYP") {
  const label = currency.toUpperCase() === "SYP" ? "ل.س" : currency
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${label}`
}
