import { HttpResponse } from "msw"
import type { Schemas } from "@/api/contract"

let lastId = 100
export const nextId = () => String(++lastId)
export const timestamp = () => new Date().toISOString()

export function mockError(status: number, code: string, message: string, field = "body") {
  return HttpResponse.json<Schemas["ErrorResponse"]>({
    error: { code, message, ...(status === 422 ? { details: [{ field, code, message }] } : {}) },
  }, { status })
}

export const unauthorized = () => mockError(401, "UNAUTHORIZED", "سجّل الدخول للمتابعة.")
export const missing = () => mockError(404, "NOT_FOUND", "المورد غير موجود.")

export function paginate<T>(entries: T[], url: string) {
  const params = new URL(url).searchParams
  const page = Math.max(1, Number(params.get("page") ?? 1) || 1)
  const limit = Math.max(1, Math.min(100, Number(params.get("limit") ?? 20) || 20))
  const offset = (page - 1) * limit
  return { data: entries.slice(offset, offset + limit), meta: { page, limit, total: entries.length, total_pages: Math.ceil(entries.length / limit) } }
}

// Contract 3.6.0 (Part B, approved by Farah 2026-12-06): every zone belongs to a city; shipping cities per country.
export const cities: Schemas["City"][] = [
  { id: "1", name: "دمشق" },
  { id: "2", name: "حلب" },
]
export const zones: Schemas["DeliveryZone"][] = [
  { id: "1", name: "دمشق", fee: 5_000, is_active: true, city_id: "1" },
  { id: "2", name: "المالكي", fee: 20_000, is_active: true, city_id: "1" },
  { id: "3", name: "الميدان", fee: 18_000, is_active: true, city_id: "1" },
  { id: "4", name: "حلب - وسط المدينة", fee: 22_000, is_active: true, city_id: "2" },
  { id: "9", name: "منطقة خارج الخدمة", fee: 0, is_active: false, city_id: "1" },
]
export const countries: Schemas["ShippingCountry"][] = [
  { id: "1", name: "لبنان", fee: 35_000, is_active: true },
  { id: "2", name: "ألمانيا", fee: 15_000_000, is_active: true },
  { id: "3", name: "الإمارات", fee: 9_000_000, is_active: true },
]
export const shippingCities: Schemas["ShippingCity"][] = [
  { id: "1", name: "بيروت", shipping_country_id: "1" },
  { id: "2", name: "طرابلس", shipping_country_id: "1" },
  { id: "3", name: "برلين", shipping_country_id: "2" },
  { id: "4", name: "دبي", shipping_country_id: "3" },
]
export const methods: Schemas["PaymentMethod"][] = [
  { id: "1", name: "الدفع الإلكتروني", type: "electronic", is_active: true },
  { id: "2", name: "الدفع عند التسليم", type: "cash_on_delivery", is_active: true },
]

export const addresses = new Map<string, Schemas["Address"][]>([
  ["1", [
    { id: "1", delivery_zone_id: "1", delivery_zone: zones[0], city_id: "1", city: "دمشق", street: "المزة، شارع الفيلات", phone: "+963900000000", is_default: true, created_at: timestamp(), updated_at: timestamp() },
    { id: "2", delivery_zone_id: "1", delivery_zone: zones[0], city_id: "1", city: "دمشق", street: "البرامكة", phone: "+963900000000", is_default: false, created_at: timestamp(), updated_at: timestamp() },
  ]],
])

export const subscriptions = new Map<string, Schemas["Subscription"]>()
export const orders = new Map<string, { customerId: string; order: Schemas["Order"] }>()
export const payments = new Map<string, { customerId: string; payment: Schemas["PaymentTransaction"] }>()
