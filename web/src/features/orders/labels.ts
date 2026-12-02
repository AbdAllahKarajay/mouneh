/**
 * @module features/orders/labels
 * @purpose All Arabic UI text of «طلباتي», order details, cancel and review dialogs (Figma; status texts from concept §10.2).
 * @rules Figma repeats «طلبك قيد التجهيز» on every frame; each status has its own message here (ط5).
 */
import type { EventType, OrderStatus, OrderType, PaymentStatus } from "@/shared/types/api"

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "بانتظار تأكيد الإدارة",
  confirmed: "مؤكد",
  preparing: "قيد التجهيز",
  ready: "جاهز",
  out_for_delivery: "خرج للتوصيل",
  delivered: "تم التسليم",
  cancelled: "ملغى",
}

/** In shipping, out_for_delivery means handed to the carrier (concept §10.2). */
export function statusLabel(status: OrderStatus, type: OrderType): string {
  return status === "out_for_delivery" && type === "shipping" ? "سُلّم لشركة الشحن" : STATUS_LABELS[status]
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "غير مدفوع",
  paid: "مدفوع",
  refunded: "تم الاسترداد",
}

const TYPE_LABELS: Record<OrderType, string> = { regular: "طلب عادي", shipping: "شحن خارجي", event: "مناسبة" }

export function typeLabel(order: { order_type: OrderType; is_scheduled: boolean; is_gift: boolean }): string {
  const flags = [order.is_scheduled && "مجدول", order.is_gift && "هدية"].filter(Boolean)
  return TYPE_LABELS[order.order_type] + (flags.length ? ` (${flags.join("، ")})` : "")
}

export const EVENT_LABELS: Record<EventType, string> = {
  wedding: "عرس",
  engagement: "خطوبة",
  graduation: "حفل تخرج",
  birthday: "عيد ميلاد",
  gathering: "عزيمة",
  company_event: "فعالية شركة",
  other: "أخرى",
}

type Message = { title: string; text: string }

export function statusMessage(status: OrderStatus, type: OrderType): Message {
  const shipping = type === "shipping"
  const messages: Record<OrderStatus, Message> = {
    pending: { title: "طلبك بانتظار تأكيد الإدارة", text: "وصلنا طلبك وعم نراجعه، وبنخبرك أول ما يتأكد." },
    confirmed: { title: "تم تأكيد طلبك", text: "صار طلبك عند جدتنا، وقريباً بتبلّش بتحضيره." },
    preparing: { title: "طلبك قيد التجهيز", text: "جدتنا عم تحضّر طلبك بكل محبة." },
    ready: { title: "طلبك جاهز", text: shipping ? "غلّفنا طلبك وناطر شركة الشحن." : "طلبك مغلّف وجاهز، وناطر ينطلق لعندك." },
    out_for_delivery: shipping
      ? { title: "طلبك مع شركة الشحن", text: "سلّمنا طلبك لشركة الشحن، وفيك تتابعه برقم التتبع." }
      : { title: "طلبك على الطريق", text: "خرج طلبك للتوصيل وصار قريب منك." },
    delivered: { title: "تم تسليم طلبك", text: "صحتين وهنا! منتمنى تشاركنا رأيك بالمنتجات." },
    cancelled: { title: "تم إلغاء طلبك", text: "هذا الطلب ملغى ولن يتم تنفيذه." },
  }
  return messages[status]
}

export const ORDERS_LABELS = {
  title: "طلباتي",
  subtitle: "تابع حالة جميع طلباتك وإدارتها",
  filters: "تصفية الطلبات",
  tabs: { all: "الكل", in_progress: "قيد المتابعة", completed: "مكتملة", cancelled_or_rejected: "ملغاة" },
  number: "رقم الطلب",
  onDate: (date: string) => `بتاريخ ${date}`,
  type: "نوع الطلب",
  total: "المبلغ الإجمالي",
  deliveryDate: "موعد التسليم",
  sendDate: "موعد الإرسال",
  view: "عرض التفاصيل",
  empty: "ما في طلبات هون بعد.",
  browse: "تصفّح المنتجات",
  range: (from: number, to: number, total: number) => `عرض ${from} - ${to} من ${total} طلبات`,
  perPage: (n: number) => `${n} طلبات لكل صفحة`,
  pages: "صفحات الطلبات",
  previous: "الصفحة السابقة",
  next: "الصفحة التالية",
} as const

export const DETAILS_LABELS = {
  title: "تفاصيل الطلب",
  back: "رجوع لطلباتي",
  notFound: "هذا الطلب غير موجود.",
  date: "تاريخ الطلب",
  track: "تتبع طلبك",
  products: (count: number) => `المنتجات (${count})`,
  subtotal: "المجموع الفرعي",
  deliveryFee: "رسوم التوصيل",
  shippingFee: "رسوم الشحن الخارجي",
  total: "المبلغ الإجمالي",
  none: "—",
  delivery: {
    title: "معلومات التوصيل",
    address: "العنوان",
    recipientAddress: "عنوان المستلم",
    recipientPhone: "رقم هاتف المستلم",
    expected: "موعد التسليم المتوقع",
    scheduled: "موعد التسليم (مجدول)",
  },
  payment: { title: "معلومات الدفع", method: "طريقة الدفع", status: "حالة الدفع", total: "المبلغ الإجمالي" },
  shipping: {
    title: "معلومات الشحن الخارجي",
    country: "بلد الوجهة",
    city: "مدينة المستلم",
    name: "اسم المستلم",
    phone: "رقم هاتف المستلم",
    address: "عنوان الشحن الكامل",
    date: "تاريخ الإرسال المفضل",
    notes: "ملاحظات الشحن",
    noNotes: "لا توجد ملاحظات",
    company: "شركة الشحن",
    tracking: "رقم التتبع",
  },
  event: {
    title: "معلومات المناسبة",
    type: "نوع المناسبة",
    date: "تاريخ المناسبة",
    time: "وقت المناسبة",
    guests: "عدد الأشخاص",
    guestsValue: (n: number) => `${n} شخصاً`,
    address: "عنوان وموقع المناسبة",
    phone: "رقم التواصل",
    notes: "الملاحظات والطلبات الخاصة",
    noNotes: "لا توجد ملاحظات",
  },
  gift: {
    title: "معلومات الهدية",
    name: "اسم المستلم",
    wrapping: "نوع التغليف",
    message: "رسالة البطاقة",
    sender: "اسم المرسل",
    hide: "إخفاء اسم المرسل",
    yes: "نعم",
    no: "لا",
  },
  cancelled: {
    title: "معلومات الإلغاء",
    date: "تاريخ الإلغاء",
    reason: "سبب الإلغاء",
    noReason: "لم يُذكر سبب",
    refund: "المبلغ المسترد",
  },
  review: "تقييم المنتجات",
  cancel: "إلغاء الطلب",
  cancelUnavailable: "الإلغاء غير متاح حالياً. يرجى التواصل مع الدعم.",
  reviewUnavailable: "يتاح التقييم بعد تسليم الطلب ولمدة 7 أيام.",
} as const

export const CANCEL_LABELS = {
  title: "إلغاء الطلب",
  question: "هل أنت متأكد من رغبتك في إلغاء طلبك رقم",
  warning: "لا يمكنك التراجع عن هذا الإجراء بعد تأكيد الإلغاء.",
  reason: "سبب الإلغاء",
  optional: "(اختياري)",
  placeholder: "اكتب سبب إلغاء طلبك هنا...",
  confirm: "تأكيد الإلغاء",
  back: "تراجع",
  tooLong: "السبب أطول من المسموح (1000 حرف).",
  conflict: "لم يعد إلغاء هذا الطلب متاحاً. حدّثنا حالته.",
} as const

export const REVIEW_LABELS = {
  title: "تقييم المنتجات",
  question: "كيف كانت تجربتك مع منتجات مونة ستي؟",
  share: "شاركنا رأيك بمنتجات طلبك",
  pick: "اختر عدد النجوم",
  stars: (n: number) => (n === 1 ? "نجمة واحدة" : n === 2 ? "نجمتان" : `${n} نجوم`),
  comment: "تعليق (اختياري)",
  placeholder: "اكتب رأيك بالمنتج...",
  submit: "إرسال التقييم",
  done: "شكراً! تم نشر تقييمك.",
  close: "إغلاق",
  tooLong: "التعليق أطول من المسموح (2000 حرف).",
  expired: "انتهت مدة تقييم هذا الطلب.",
  exists: "قيّمت هذا المنتج من قبل.",
  notDelivered: "يتاح التقييم بعد تسليم الطلب.",
} as const

export const ORDER_ERROR = "حدث خطأ غير متوقع. حاول مرة أخرى."
