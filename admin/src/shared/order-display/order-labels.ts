/**
 * @labels orderDisplayLabels
 * @feature shared (order display)
 * @purpose Arabic labels for order types, statuses and flags, used wherever orders are shown.
 * @spec concept.md §16 (status / payment_status display names)
 * @used-by OrderStatusBadges, OrderTypeIndicators, features/orders, dashboard-home
 */
import type {
  OrderStatus,
  OrderType,
  PaymentMethodType,
  PaymentStatus,
} from "@/shared/order-display/order-enums"

export const orderTypeLabels: Record<OrderType, string> = {
  regular: "عادي",
  shipping: "شحن خارجي",
  event: "مناسبة",
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "بانتظار تأكيد الإدارة",
  confirmed: "مؤكد",
  preparing: "قيد التجهيز",
  ready: "جاهز",
  out_for_delivery: "خرج للتوصيل",
  delivered: "تم التسليم",
  cancelled: "ملغي",
}

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  unpaid: "غير مدفوع",
  paid: "مدفوع",
  refunded: "تم الاسترداد",
}

export const paymentMethodTypeLabels: Record<PaymentMethodType, string> = {
  cash_on_delivery: "نقدي عند التسليم",
  electronic: "دفع إلكتروني",
}

export const orderFlagLabels = {
  scheduled: "مجدول",
  notScheduled: "غير مجدول",
  gift: "هدية",
  notGift: "ليس هدية",
} as const
