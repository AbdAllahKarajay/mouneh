/**
 * @labels taxonomyLabels
 * @feature taxonomy
 * @purpose Arabic UI strings for the categories & seasons screen.
 * @spec concept.md §18
 */
import type { CategoryStatus, SeasonStatus } from "@/features/taxonomy/types/taxonomy.types"

export const categoryStatusLabels: Record<CategoryStatus, string> = {
  active: "ظاهر",
  hidden: "مخفي",
}

export const seasonStatusLabels: Record<SeasonStatus, string> = {
  upcoming: "قادم",
  active: "نشط",
  ended: "منتهٍ",
}

export const taxonomyLabels = {
  categories: {
    title: "التصنيفات",
    add: "إضافة تصنيف",
    edit: "تعديل",
    addTitle: "إضافة تصنيف",
    editTitle: "تعديل التصنيف",
    name: "الاسم",
    status: "الحالة",
    statusHint: "التصنيف المخفي لا يظهر في الموقع.",
    allowsShipping: "يسمح بالشحن الخارجي",
    allowsShippingHint: "منتجات وصناديق هذا التصنيف يمكن تفعيل الشحن لها (مثلاً المونة)، والطبخات الطازجة لا.",
    shipping: "الشحن",
    empty: "لا توجد تصنيفات",
    nameRequired: "أدخل اسم التصنيف.",
  },
  seasons: {
    title: "المواسم",
    add: "إضافة موسم",
    edit: "تعديل",
    addTitle: "إضافة موسم",
    editTitle: "تعديل الموسم",
    name: "الاسم",
    startDate: "تاريخ البداية",
    endDate: "تاريخ النهاية",
    status: "الحالة",
    statusHint: "تُحسب الحالة تلقائياً من التاريخين.",
    empty: "لا توجد مواسم",
    nameRequired: "أدخل اسم الموسم.",
    dateRequired: "أدخل التاريخ.",
    endBeforeStart: "تاريخ النهاية يجب ألا يسبق تاريخ البداية.",
  },
  actions: "الإجراءات",
  yes: "نعم",
  no: "لا",
  linkingNote: "ربط المنتج أو الصندوق أو خطة الاشتراك بموسم أو تصنيف يتم من نموذج كل منها.",
} as const
