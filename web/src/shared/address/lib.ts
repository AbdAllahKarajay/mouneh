/**
 * @module shared/address/lib
 * @purpose Address form schema, labels and helpers.
 * @spec swagger AddressInput, DeliveryZone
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
  isDefault: "تعيين كعنوان افتراضي",
  select: "اختر…",
  zoneServed: (zone: string, fee: string) => ["منطقة ", zone, ` ضمن مناطق الخدمة · رسوم التوصيل ${fee}.`] as const,
  required: "هذا الحقل مطلوب.",
  tooLong: "النص أطول من المسموح.",
  phoneInvalid: PHONE_ERROR,
  invalid: "القيمة غير صالحة.",
  zoneRefused: "المنطقة غير متاحة حالياً. اختر منطقة أخرى.",
  limit: "وصلت للحد الأقصى (5 عناوين). احذف عنواناً من حسابك أولاً.",
  error: "حدث خطأ غير متوقع. حاول مرة أخرى.",
} as const

const L = ADDRESS_LABELS
const text = (max: number) => z.string().trim().min(1, L.required).max(max, L.tooLong)

export const addressSchema = z.object({
  delivery_zone_id: z.string().min(1, L.required),
  city: text(100),
  street: text(255),
  phone: z.string().trim().min(1, L.required).refine(isValidPhone, L.phoneInvalid),
  access_details: z.string().trim().max(1000, L.tooLong),
  is_default: z.boolean(),
})
export type AddressValues = z.infer<typeof addressSchema>

export function zoneOf(address: Address, zones: DeliveryZone[] = []): DeliveryZone | undefined {
  return zones.find((z) => String(z.id) === String(address.delivery_zone_id)) ?? address.delivery_zone
}

export function toAddressInput(address: Address, isDefault: boolean): AddressInput {
  return {
    delivery_zone_id: String(address.delivery_zone_id),
    city: address.city,
    street: address.street,
    phone: address.phone,
    access_details: address.access_details || undefined,
    is_default: isDefault,
  }
}
