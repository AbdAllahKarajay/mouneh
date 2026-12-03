import type { GrandmaStatus } from "@/features/grandmas/types/grandma.types"
import type { StatusTone } from "@/shared/components/status-badge/StatusBadge"

export const grandmaStatuses: Record<GrandmaStatus, { label: string; tone: StatusTone; action: string; effect: string }> = {
  pending: { label: "قيد المراجعة", tone: "warning", action: "إعادة إلى قيد المراجعة", effect: "ستُخفى صفحة الجدة من الموقع." },
  active: { label: "نشطة", tone: "success", action: "تفعيل", effect: "ستظهر صفحة الجدة في الموقع." },
  unavailable: {
    label: "غير متاحة",
    tone: "neutral",
    action: "تعطيل",
    effect: "سيتوقف استقبال طلبات جديدة على منتجات الجدة وتستمر طلباتها الحالية.",
  },
}

export const grandmaStatusOptions = Object.entries(grandmaStatuses).map(([value, { label }]) => ({ value, label }))

export const grandmasLabels = {
  title: "إدارة الجدّات",
  description: "إدارة ملفات الجدّات وحالاتهن وتعيين جدة الشهر.",
  add: "إضافة جدة",
  edit: "تعديل بيانات الجدة",
  details: "عرض التفاصيل",
  detailsDescription: "الملف التعريفي وبيانات التواصل وساعات استقبال الطلبات.",
  search: "ابحث باسم الجدة",
  allStatuses: "الكل",
  name: "اسم الجدة",
  bio: "النبذة التعريفية",
  story: "قصة الجدة",
  status: "الحالة",
  productsCount: "عدد المنتجات",
  ofMonth: "جدة الشهر",
  assignOfMonth: "تعيين جدة الشهر",
  confirmOfMonth: (name: string) => `ستُعيَّن «${name}» جدة الشهر، ويُلغي الخادم تعيين الجدة الحالية تلقائياً.`,
  confirmStatus: (name: string, effect: string) => `سيُطبَّق هذا التغيير على «${name}». ${effect}`,
  empty: "لا توجد جدّات بعد",
  noResults: "لا توجد نتائج مطابقة",
  noResultsDescription: "جرّب البحث باسم آخر أو تغيير فلتر الحالة.",
  image: "رابط صورة الجدة",
  imageHint: "أدخل رابطاً مباشراً للصورة يبدأ بـ https:// أو http:// لمعاينتها.",
  preview: "معاينة صورة الجدة",
  noImage: "صورة الجدة غير متوفرة",
  phone: "رقم التواصل الإداري",
  from: "استقبال الطلبات من",
  to: "استقبال الطلبات حتى",
  editStatusHint: "يمكن تغيير الحالة من قائمة إجراءات الجدة في الجدول.",
  errors: {
    nameRequired: "أدخل اسم الجدة.",
    nameTooLong: "يجب ألا يتجاوز اسم الجدة 100 حرف.",
    invalidStatus: "اختر حالة صالحة.",
    invalidImage: "أدخل رابط صورة صالحاً يبدأ بـ https:// أو http://.",
    invalidPhone: "أدخل رقم هاتف من 6 إلى 20 حرفاً.",
    invalidTime: "أدخل وقتاً صالحاً بصيغة الساعة والدقيقة.",
    replaceImage: "أدخل رابطاً بديلاً للصورة الحالية.",
    replacePhone: "أدخل رقماً بديلاً لرقم التواصل الحالي.",
    replaceTime: "أدخل وقتاً بديلاً للوقت الحالي.",
  },
  created: "تمت إضافة الجدة.",
  updated: "تم حفظ بيانات الجدة.",
  statusChanged: "تم تغيير حالة الجدة.",
  ofMonthSet: "تم تعيين جدة الشهر.",
}
