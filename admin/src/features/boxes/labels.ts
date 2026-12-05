/**
 * @labels boxesLabels
 * @feature boxes
 * @purpose Arabic UI strings for boxes, their form and images (voice recordings moved to shared/voice-messages, 2026-12-05).
 * @spec concept.md §18 (الصناديق)
 */
import type { AvailabilityLabel, FulfillmentType, ProductStatus } from "@/features/boxes/types/box.types"

export const productStatusLabels: Record<ProductStatus, string> = { draft: "مسودة", active: "منشور", hidden: "مخفي" }
export const fulfillmentLabels: Record<FulfillmentType, string> = { ready: "جاهز (حسب المخزون)", made_to_order: "يُحضَّر عند الطلب" }
export const availabilityLabels: Record<AvailabilityLabel, string> = {
  available: "متوفر",
  made_to_order: "يُحضَّر عند الطلب",
  unavailable: "غير متوفر",
}

export const boxesLabels = {
  list: {
    searchPlaceholder: "ابحث باسم الصندوق…",
    add: "إضافة صندوق",
    name: "الصندوق",
    grandma: "الجدة",
    price: "السعر",
    status: "حالة النشر",
    availability: "التوفر",
    stock: "المخزون",
    channels: "القنوات",
    contents: "المحتويات",
    edit: "تعديل",
    images: "الصور",
    empty: "لا توجد صناديق",
    emptyFiltered: "لا توجد صناديق مطابقة",
    filterStatus: "حالة النشر",
    all: "الكل",
    itemsCount: (n: number) => `${n} بند`,
  },
  channels: { regular: "عادي", shipping: "شحن", event: "مناسبات" },
  form: {
    addTitle: "إضافة صندوق",
    editTitle: "تعديل الصندوق",
    description: "الصندوق منتج يتبع جدة واحدة وله مخزون مستقل عن محتوياته.",
    sections: { basics: "البيانات الأساسية", sale: "البيع والتنفيذ", channels: "قنوات البيع", contents: "المحتويات" },
    grandma: "الجدة",
    category: "التصنيف",
    season: "الموسم",
    noSeason: "بدون موسم",
    name: "اسم الصندوق",
    descriptionField: "الوصف",
    price: "السعر",
    saleUnit: "وحدة البيع",
    storage: "طريقة التخزين",
    status: "حالة النشر",
    fulfillment: "نوع التنفيذ",
    leadTime: "مدة التحضير (أيام)",
    stock: "المخزون",
    allowScheduling: "يسمح بالجدولة",
    madeToOrderScheduling: "المنتج الذي يُحضَّر عند الطلب يسمح بالجدولة دائماً.",
    shippingBlocked: "لا تُفعَّل أهلية الشحن: بعض محتويات الصندوق غير صالحة للشحن.",
    shippingCategoryBlocked: "لا تُفعَّل أهلية الشحن: التصنيف المختار لا يسمح بالشحن.",
    shippingFreeText: "البنود النصية لا يمكن التحقق من صلاحيتها للشحن هنا؛ الخادم يتحقق عند الحفظ.",
    addProductItem: "إضافة منتج",
    addTextItem: "إضافة بند نصي",
    product: "المنتج",
    itemName: "البند",
    quantity: "الكمية",
    removeItem: "حذف البند",
    pickGrandmaFirst: "اختر الجدة أولاً.",
    errors: {
      grandma: "اختر الجدة.",
      category: "اختر التصنيف.",
      name: "أدخل اسم الصندوق (200 حرف كحد أقصى).",
      price: "أدخل سعراً صحيحاً (منزلتان عشريتان كحد أقصى).",
      saleUnit: "أدخل وحدة البيع (50 حرفاً كحد أقصى).",
      leadTime: "مدة التحضير رقم صحيح من 1 فأكثر.",
      stock: "أدخل المخزون (رقم من 0 فأكثر).",
      items: "أضف بنداً واحداً على الأقل.",
      item: "كل بند يحتاج منتجاً أو اسماً وكمية أكبر من صفر.",
    },
  },
  images: {
    title: (name: string) => `صور «${name}»`,
    description: "الصورة المرفوعة تُضاف تلقائياً دون ضغط «إضافة». أو أضف رابطاً مباشراً.",
    url: "أو رابط الصورة (اختياري)",
    add: "إضافة",
    remove: "حذف الصورة",
    empty: "لا توجد صور",
    urlInvalid: "أدخل رابطاً صحيحاً يبدأ بـ http:// أو https://",
    close: "إغلاق",
  },
} as const
