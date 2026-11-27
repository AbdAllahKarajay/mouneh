/**
 * @labels sharedLabels
 * @feature shared
 * @purpose Arabic default strings for shared UI components (states, dialogs, tables, fields).
 * @rules Features may override any text through component props.
 */
export const sharedLabels = {
  states: {
    loading: "جارٍ التحميل…",
    emptyTitle: "لا توجد بيانات",
    errorTitle: "تعذّر تحميل البيانات",
    errorDescription: "حدث خطأ أثناء الاتصال بالخادم. حاول مرة أخرى.",
    retry: "إعادة المحاولة",
  },
  confirm: {
    confirm: "تأكيد",
    cancel: "إلغاء",
    reasonLabel: "السبب",
    reasonRequired: "يجب إدخال السبب.",
    errorFallback: "تعذّر تنفيذ العملية. حاول مرة أخرى.",
  },
  table: {
    searchPlaceholder: "بحث…",
    rowActions: "الإجراءات",
    rowsPerPage: "عدد الصفوف",
    totalRows: (total: number) => `الإجمالي: ${total}`,
    pageOf: (page: number, pageCount: number) => `الصفحة ${page} من ${pageCount}`,
    firstPage: "الصفحة الأولى",
    previousPage: "الصفحة السابقة",
    nextPage: "الصفحة التالية",
    lastPage: "الصفحة الأخيرة",
    sortAscending: "ترتيب تصاعدي",
    sortDescending: "ترتيب تنازلي",
  },
  fields: {
    required: "هذا الحقل مطلوب.",
    selectPlaceholder: "اختر…",
  },
} as const
