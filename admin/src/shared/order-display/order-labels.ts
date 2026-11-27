/**
 * @labels orderDisplayLabels
 * @feature shared (order display)
 * @purpose Arabic labels for order types, statuses and flags, used wherever orders are shown.
 * @spec concept.md §10.1–§10.3
 * @used-by OrderStatusBadges, OrderTypeIndicators, features/orders, dashboard-home
 */
import type { OrderStatus, OrderType, PaymentStatus } from "@/shared/order-display/order-enums"

export const orderTypeLabels: Record<OrderType, string> = {
  regular: "عادي",
  shipping: "شحن خارجي",
  event: "مناسبة",
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "بانتظار المراجعة",
  awaiting_payment: "بانتظار الدفع",
  confirmed: "مؤكد",
  preparing: "قيد التحضير",
  ready: "جاهز",
  out_for_delivery: "خرج للتوصيل",
  shipped: "تم الشحن",
  in_transit: "في الطريق",
  delivered: "تم التسليم",
  rejected: "مرفوض",
  cancelled: "ملغى",
}

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  unpaid: "غير مدفوع",
  paid: "مدفوع",
  failed: "فشل الدفع",
  refunded: "مُسترد",
}

export const orderFlagLabels = {
  scheduled: "مجدول",
  notScheduled: "غير مجدول",
  gift: "هدية",
  notGift: "ليس هدية",
} as const
