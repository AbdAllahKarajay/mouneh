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
    forbiddenTitle: "لا تملك صلاحية الوصول",
    forbiddenDescription: "ليس لديك صلاحية لعرض هذه البيانات. تواصل مع مدير النظام إذا كنت تحتاج إليها.",
    updating: "جارٍ تحديث البيانات",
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
  form: {
    save: "حفظ",
    cancel: "إلغاء",
    reset: "تراجع عن التغييرات",
    saved: "تم الحفظ.",
  },
  toasts: {
    saved: "تم الحفظ بنجاح.",
    orderUpdated: "تم تحديث الطلب.",
    refundRecorded: "تم تسجيل الاسترداد.",
    imageAdded: "تمت إضافة الصورة.",
    imageRemoved: "تم حذف الصورة.",
    adminEnabled: "تم تفعيل الحساب.",
    adminDisabled: "تم تعطيل الحساب.",
    permissionsSaved: "تم حفظ الصلاحيات.",
    refreshFailed: "تعذّر تحديث البيانات؛ المعروض قد يكون قديماً.",
  },
  fields: {
    required: "هذا الحقل مطلوب.",
    selectPlaceholder: "اختر…",
  },
  apiErrors: {
    not_configured: "الخدمة غير متصلة بعد: لم يتم ضبط عنوان الخادم.",
    not_ready: "هذه الخدمة غير متاحة بعد في الخادم.",
    network: "تعذّر الاتصال بالخادم. تحقق من الاتصال وحاول مرة أخرى.",
    timeout: "استغرق الخادم وقتاً طويلاً في الرد. حاول مرة أخرى.",
    unauthorized: "انتهت الجلسة أو بيانات الدخول غير صحيحة.",
    forbidden: "لا تملك صلاحية تنفيذ هذه العملية.",
    not_found: "العنصر المطلوب غير موجود.",
    validation: "البيانات المرسلة غير صالحة.",
    conflict: "تعذّر تنفيذ العملية بسبب تعارض مع الحالة الحالية.",
    too_large: "حجم الملف أكبر من المسموح.",
    unsupported_type: "نوع الملف غير مدعوم.",
    server: "حدث خطأ في الخادم. حاول لاحقاً.",
    unknown: "حدث خطأ غير متوقع.",
  },
} as const
