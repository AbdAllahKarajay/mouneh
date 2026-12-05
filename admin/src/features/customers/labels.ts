/**
 * @labels customersLabels
 * @feature customers
 * @purpose Arabic UI strings for the customers list and profile.
 * @spec concept.md §21
 */
import type { AccountStatus, SubscriptionStatus } from "@/features/customers/types/customer.types"

export const accountStatusLabels: Record<AccountStatus, string> = {
  active: "نشط",
  disabled: "معطّل",
}

export const subscriptionStatusLabels: Record<SubscriptionStatus, string> = {
  pending_payment: "بانتظار الدفع",
  active: "نشط",
  completed: "مكتمل",
  cancelled: "ملغي",
}

export const customersLabels = {
  list: {
    searchPlaceholder: "ابحث بالاسم أو رقم الهاتف…",
    name: "الاسم",
    phone: "الهاتف",
    createdAt: "تاريخ إنشاء الحساب",
    status: "حالة الحساب",
    viewProfile: "عرض الملف",
    emptyTitle: "لا يوجد عملاء",
    emptySearchTitle: "لا يوجد عملاء مطابقون",
    emptySearchDescription: "جرّب اسماً أو رقماً آخر.",
  },
  profile: {
    back: "العودة إلى العملاء",
    notFoundTitle: "العميل غير موجود",
    notFoundDescription: "ربما أن الرابط غير صحيح.",
    info: "بيانات العميل",
    since: (date: string) => `عميل من ${date}`,
    addresses: "العناوين",
    noAddresses: "لا توجد عناوين نشطة",
    defaultAddress: "افتراضي",
    zone: "المنطقة",
    address: "العنوان",
    accessDetails: "تفاصيل الوصول",
    addressPhone: "الهاتف",
    orders: "الطلبات",
    noOrders: "لا توجد طلبات لهذا العميل",
    allOrders: "كل طلبات العميل",
    subscriptions: "الاشتراكات",
    noSubscriptions: "لا توجد اشتراكات لهذا العميل",
    allSubscriptions: "كل اشتراكات العميل",
  },
  columns: {
    orderNumber: "رقم الطلب",
    type: "النوع",
    grandma: "الجدة",
    status: "حالة الطلب",
    payment: "حالة الدفع",
    total: "الإجمالي",
    date: "التاريخ",
    subscription: "الاشتراك",
    plan: "الخطة",
    subscriptionStatus: "الحالة",
    period: "الفترة",
    price: "السعر",
  },
} as const
