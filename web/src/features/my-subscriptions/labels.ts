/**
 * @module features/my-subscriptions/labels
 * @purpose Arabic UI text of «اشتراكاتي» (Figma) and its details page (not designed; concept §3.9-د, §6).
 */
import type { SubscriptionDeliveryStatus, SubscriptionStatus } from "@/shared/types/api"

export const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  pending_payment: "بانتظار الدفع",
  active: "فعّال",
  completed: "مكتمل",
  cancelled: "ملغي",
}

export const DELIVERY_LABELS: Record<SubscriptionDeliveryStatus, string> = {
  scheduled: "مجدولة",
  preparing: "قيد التجهيز",
  delivered: "مسلّمة",
  cancelled: "ملغية",
}

export const PLAN_TYPE_LABELS = { weekly: "اشتراك أسبوعي", seasonal: "اشتراك موسمي" } as const

export const LIST_LABELS = {
  title: "اشتراكاتي",
  subtitle: "تابع اشتراكاتك ومواعيد تسليماتك.",
  filters: "تصفية الاشتراكات",
  tabs: { current: "الاشتراكات الحالية", past: "الاشتراكات السابقة" },
  start: "تاريخ البداية",
  end: "تاريخ النهاية",
  next: "موعد التسليم القادم",
  progress: "معدل الإنجاز",
  done: "التسليمات المكتملة",
  remaining: "المتبقي من التسليمات",
  view: "عرض التفاصيل",
  pages: "صفحات الاشتراكات",
  empty: { current: "ما عندك اشتراكات حالية.", past: "ما عندك اشتراكات سابقة." },
  browse: "تصفّح الاشتراكات",
  none: "—",
} as const

export const DETAILS_LABELS = {
  title: "تفاصيل الاشتراك",
  back: "رجوع لاشتراكاتي",
  notFound: "هذا الاشتراك غير موجود.",
  deliveries: "مواعيد التسليم",
  deliveryNumber: (n: number) => `التسليمة ${n}`,
  noDeliveries: "تُنشأ مواعيد التسليم بعد تفعيل الاشتراك.",
  box: "محتويات الصندوق",
  delivery: "معلومات التوصيل",
  grandma: "الجدة",
  address: "العنوان",
  phone: "رقم الهاتف",
  payment: "معلومات الدفع",
  method: "طريقة الدفع",
  subtotal: "سعر الاشتراك",
  fee: "رسوم التوصيل",
  total: "المبلغ الإجمالي",
  deadline: "مهلة الدفع",
  refund: "المبلغ المسترد",
  request: {
    title: "طلب الإلغاء",
    date: "تاريخ الطلب",
    status: "حالة الطلب",
    reason: "السبب",
    statuses: { pending: "قيد المراجعة", approved: "تمت الموافقة", rejected: "مرفوض" },
  },
  cancel: "طلب إلغاء الاشتراك",
  cancelPending: "طلب إلغائك قيد المراجعة من الإدارة.",
  dialog: {
    title: "طلب إلغاء الاشتراك",
    question: (name: string) => `هل تريد طلب إلغاء «${name}»؟`,
    warning: "تراجع الإدارة طلبك، وتحدد سياسة المنصة مصير مبلغ التسليمات المتبقية.",
    reason: "سبب الإلغاء",
    optional: "(اختياري)",
    placeholder: "اكتب سبب إلغاء اشتراكك هنا...",
    confirm: "إرسال الطلب",
    back: "تراجع",
    tooLong: "السبب أطول من المسموح (1000 حرف).",
    conflict: "لا يمكن إرسال طلب إلغاء لهذا الاشتراك الآن.",
    error: "حدث خطأ غير متوقع. حاول مرة أخرى.",
  },
} as const
