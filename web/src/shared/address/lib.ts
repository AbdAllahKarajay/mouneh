/**
 * @module shared/address/lib
 * @purpose Address form schema, labels and helpers.
 * @rules Contract 3.6.0: city_id (picked from GET /cities) replaces the free-text city; the zone must be one of its zones.
 *        zoneLabel / withPlace build the fixed start of an address text (zone without its list of districts); stripPlace
 *        takes it off again to edit what follows (access_details of a saved address).
 * @spec swagger AddressInput, DeliveryZone, City
 */
import { z } from "zod"
import { isValidPhone, PHONE_ERROR } from "@/shared/lib/phone"
import type { Address, AddressInput, DeliveryZone } from "@/shared/types/api"

export const ADDRESS_LABELS = {
  city: "المدينة",
  zone: "المنطقة",
  street: "الشارع",
  phone: "رقم الهاتف",
  access: "تفاصيل الوصول (اختياري)",
  placeFirst: "المدينة والمنطقة",
  accessDetail: "البناء، الطابق، علامة مميزة…",
  isDefault: "تعيين كعنوان افتراضي",
  select: "اختر…",
  cityFirst: "اختر المدينة أولاً",
  loading: "جارٍ التحميل…",
  loadFailed: "تعذّر التحميل، اضغط للمحاولة مجدداً",
  zoneServed: (zone: string, fee: string) => ["منطقة ", zone, ` ضمن مناطق الخدمة · رسوم التوصيل ${fee}.`] as const,
  required: "هذا الحقل مطلوب.",
  tooLong: "النص أطول من المسموح.",
  phoneInvalid: PHONE_ERROR,
  invalid: "القيمة غير صالحة.",
  zoneRefused: "المنطقة غير متاحة حالياً. اختر منطقة أخرى.",
  cityRefused: "المدينة غير متاحة حالياً. اختر مدينة أخرى.",
  zoneMismatch: "هذه المنطقة ليست ضمن المدينة المختارة. اختر المنطقة من جديد.",
  limit: "وصلت للحد الأقصى (5 عناوين). احذف عنواناً من حسابك أولاً.",
  error: "حدث خطأ غير متوقع. حاول مرة أخرى.",
} as const

const L = ADDRESS_LABELS
const text = (max: number) => z.string().trim().min(1, L.required).max(max, L.tooLong)

export const addressSchema = z.object({
  city_id: z.string().min(1, L.required),
  delivery_zone_id: z.string().min(1, L.required),
  street: text(255),
  phone: z.string().trim().min(1, L.required).refine(isValidPhone, L.phoneInvalid),
  // What is typed after the fixed place (≤900, so place + «، » + this stays under the API 1000).
  access_details: z.string().trim().max(900, L.tooLong),
  is_default: z.boolean(),
})
export type AddressValues = z.infer<typeof addressSchema>

export function zoneOf(address: Address, zones: DeliveryZone[] = []): DeliveryZone | undefined {
  return zones.find((z) => String(z.id) === String(address.delivery_zone_id)) ?? address.delivery_zone
}

export function toAddressInput(address: Address, isDefault: boolean): AddressInput {
  return {
    delivery_zone_id: String(address.delivery_zone_id),
    city_id: String(address.city_id),
    street: address.street,
    phone: address.phone,
    access_details: address.access_details || undefined,
    is_default: isDefault,
  }
}

/** A zone name without its list of districts: «دمشق - وسط المدينة (المالكي، …)» → «دمشق - وسط المدينة». */
export function zoneLabel(name: string): string {
  return name.replace(/\s*\(.*\)\s*$/, "").trim()
}

/** The address text sent to the API: the fixed place first, then what the customer typed. */
export function withPlace(place: string, detail: string): string {
  const rest = detail.trim()
  return place && rest ? `${place}، ${rest}` : place || rest
}

/** What follows the fixed place in a saved text, to edit it again («دمشق - وسط المدينة، بناء 7» → «بناء 7»). */
export function stripPlace(text: string, place: string): string {
  if (!place) return text
  if (text === place) return ""
  return text.startsWith(`${place}، `) ? text.slice(place.length + 2) : text
}
