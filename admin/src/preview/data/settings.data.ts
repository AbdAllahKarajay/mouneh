/**
 * @data preview settings, delivery & shipping, activity
 * @feature preview (TEMPORARY)
 * @purpose Small, consistent reference data for the remaining implemented pages.
 * @rules TODO: Replace with real API integration (delete with src/preview/).
 *        Fees in JOD (platform currency in PREVIEW_SYSTEM_SETTINGS).
 * @used-by src/preview/sources/*
 */
import type { ActivityLogEntry } from "@/features/super-admin/activity-log/activity-log"
import type { CommissionSettings } from "@/features/super-admin/commission/commission"
import type { PaymentSettings } from "@/features/super-admin/payment-settings/payment-settings"
import type { SystemSettings } from "@/features/super-admin/system-settings/system-settings"
import type {
  DeliveryZone,
  ShippingCompany,
  ShippingCountry,
} from "@/features/delivery-shipping/types/delivery-shipping.types"

export const PREVIEW_ZONES: DeliveryZone[] = [
  { id: "z-1", name: "عمّان الغربية", fee: 2.5, active: true },
  { id: "z-2", name: "عمّان الشرقية", fee: 2, active: true },
  { id: "z-3", name: "الزرقاء", fee: 3.5, active: false },
]

export const PREVIEW_COUNTRIES: ShippingCountry[] = [
  { id: "sc-1", name: "الإمارات", fee: 18, active: true },
  { id: "sc-2", name: "ألمانيا", fee: 25, active: true },
  { id: "sc-3", name: "كندا", fee: 32, active: false },
]

export const PREVIEW_COMPANIES: ShippingCompany[] = [
  { id: "co-1", name: "أرامكس", active: true },
  { id: "co-2", name: "DHL Express", active: true },
  { id: "co-3", name: "سمسا", active: false },
]

export const PREVIEW_SYSTEM_SETTINGS: SystemSettings = {
  platform_name: "مونة الجدّات",
  language: "ar",
  currency: "JOD",
}

export const PREVIEW_PAYMENT_SETTINGS: PaymentSettings = {
  methods: [
    { key: "cash_on_delivery", label: "الدفع عند الاستلام", enabled: true },
    { key: "card", label: "بطاقة بنكية (دفع إلكتروني)", enabled: true },
    { key: "wallet", label: "محفظة إلكترونية", enabled: false },
  ],
  deadlines: { shipping_hours: 48, event_hours: 48, subscription_hours: 24 },
}

export const PREVIEW_COMMISSION: CommissionSettings = {
  rate: 12.5,
  updated_at: "2026-11-15T10:00:00+03:00",
  updated_by_name: "معاينة — مدير النظام",
}

export const PREVIEW_ACTIVITY: ActivityLogEntry[] = [
  { id: "act-5", actor_id: "adm-2", actor_name: "هبة خليل", action: "تحويل الطلب إلى «قيد التحضير»", module: "الطلبات", target: "MG-1032", details: { from: "confirmed", to: "preparing" }, created_at: "2026-11-28T07:00:00+03:00" },
  { id: "act-4", actor_id: "adm-2", actor_name: "هبة خليل", action: "قبول طلب شحن", module: "الطلبات", target: "MG-1035", details: { status: "awaiting_payment" }, created_at: "2026-11-28T09:30:00+03:00" },
  { id: "act-3", actor_id: "adm-3", actor_name: "عمر نصّار", action: "تسجيل شحنة", module: "الطلبات", target: "MG-1029", details: { company: "أرامكس", tracking: "AWB 3021 7788 45" }, created_at: "2026-11-26T12:10:00+03:00" },
  { id: "act-2", actor_id: "adm-3", actor_name: "عمر نصّار", action: "تعطيل منطقة توصيل", module: "التوصيل والشحن", target: "الزرقاء", details: null, created_at: "2026-11-20T15:40:00+03:00" },
  { id: "act-1", actor_id: "dev-preview", actor_name: "معاينة — مدير النظام", action: "تعديل نسبة العمولة", module: "العمولة", target: null, details: { from: 10, to: 12.5 }, created_at: "2026-11-15T10:00:00+03:00" },
]
