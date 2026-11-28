/**
 * @labels appLabels
 * @feature app
 * @purpose Arabic UI strings for the dashboard shell (layout, sidebar, header, guard pages).
 */
export const appLabels = {
  brandName: "مونة الجدّات",
  brandSubtitle: "لوحة الإدارة",
  navGroups: {
    main: "الأقسام",
    system: "إدارة النظام",
  },
  nav: {
    home: "الرئيسية",
    orders: "الطلبات",
    grandmas: "الجدّات",
    products: "المنتجات",
    categories: "التصنيفات والمواسم",
    subscriptions: "الاشتراكات",
    events: "المناسبات",
    deliveryShipping: "التوصيل والشحن",
    boxes: "الصناديق والهدايا",
    customers: "العملاء",
    reports: "التقارير",
    admins: "إدارة المدراء",
    systemSettings: "إعدادات النظام",
    paymentSettings: "إعدادات الدفع",
    commission: "العمولة",
    activityLog: "سجل النشاطات",
  },
  devPreview: {
    title: "وضع المعاينة (للتطوير فقط)",
    description: "جلسة تجريبية محلية بلا Backend — لا توجد بيانات حقيقية، ولا يظهر هذا الوضع في نسخة الإنتاج.",
    dataNotice:
      "البيانات المعروضة تجريبية للمعاينة فقط. إضافة المدراء وتعديل صلاحياتهم تعمل مؤقتاً داخل هذه الصفحة وتُمسح عند التحديث؛ باقي عمليات الحفظ غير متاحة.",
  },
  routeTitles: {
    orderDetails: "تفاصيل الطلب",
    ordersScheduled: "الطلبات المجدولة",
    ordersShipping: "طلبات الشحن",
    ordersGifts: "طلبات الهدايا",
    deliveryLocal: "التوصيل المحلي",
    deliveryInternational: "الشحن الخارجي",
  },
  accessDenied: {
    title: "لا تملك صلاحية الوصول",
    description:
      "ليس لديك صلاحية لعرض هذه الصفحة. تواصل مع مدير النظام إذا كنت تحتاج إليها.",
    backHome: "العودة إلى الرئيسية",
  },
  underConstruction: {
    title: "هذا القسم قيد الإنشاء",
    description: "لم تُجهَّز هذه الصفحة بعد، وستتوفر في مرحلة قادمة.",
    backHome: "العودة إلى الرئيسية",
  },
} as const
