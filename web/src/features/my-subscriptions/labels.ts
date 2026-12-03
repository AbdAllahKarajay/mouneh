/**
 * @module features/my-subscriptions/labels
 * @purpose Arabic UI text of «اشتراكاتي» (Figma) and its details page with the cancellation dialogs (Figma).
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

const ORDINALS = [
  "الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة",
  "السابعة", "الثامنة", "التاسعة", "العاشرة", "الحادية عشرة", "الثانية عشرة",
]

export const DETAILS_LABELS = {
  title: "تفاصيل الاشتراك",
  back: "رجوع لاشتراكاتي",
  notFound: "هذا الاشتراك غير موجود.",
  done: "التسليمات المنفذة",
  remaining: "التسليمات المتبقية",
  deliveries: "جدول التسليمات",
  delivery: "التسليمة",
  date: "موعد التسليم",
  status: "الحالة",
  ordinal: (n: number) => ORDINALS[n - 1] ?? `رقم ${n}`,
  noDeliveries: "تُنشأ مواعيد التسليم بعد تفعيل الاشتراك.",
  payNotice: (deadline: string) => (deadline ? `أكمل الدفع قبل ${deadline} لتفعيل اشتراكك.` : "أكمل الدفع لتفعيل اشتراكك."),
  pay: "متابعة الدفع",
  cancel: "طلب إلغاء الاشتراك",
  cancelReview: "يخضع طلب الإلغاء لمراجعة الإدارة.",
  cancelPending: "طلب إلغائك قيد المراجعة من الإدارة.",
  cancelRejected: "رُفض طلب إلغائك السابق. يخضع أي طلب جديد لمراجعة الإدارة.",
  dialog: {
    title: "طلب إلغاء الاشتراك",
    question: (name: string) => `هل أنت متأكد من رغبتك في طلب إلغاء اشتراكك في ${name}؟`,
    policy: "سيتم إرسال طلب الإلغاء إلى الإدارة لمراجعته، وتحديد مصير المبلغ المتعلق بالتسليمات المتبقية وفق سياسة المنصة.",
    confirm: "إلغاء الاشتراك",
    back: "تراجع",
    conflict: "لا يمكن إرسال طلب إلغاء لهذا الاشتراك الآن.",
    error: "حدث خطأ غير متوقع. حاول مرة أخرى.",
  },
  sent: {
    title: "تم إرسال طلب الإلغاء بنجاح",
    text: "تم إرسال طلب إلغاء اشتراكك إلى الإدارة، وهو الآن بانتظار المراجعة.",
    ok: "حسناً",
  },
} as const
