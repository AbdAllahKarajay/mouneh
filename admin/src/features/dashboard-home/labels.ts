/**
 * @labels dashboardHomeLabels
 * @feature dashboard-home
 * @purpose Arabic UI strings for the dashboard home page.
 * @spec concept.md §11.1
 */
export const dashboardHomeLabels = {
  title: "الرئيسية",
  stats: {
    totalOrders: "إجمالي الطلبات",
    newOrders: "الطلبات الجديدة",
    preparingOrders: "قيد التحضير",
    newShippingOrders: "طلبات شحن جديدة",
    newEventOrders: "طلبات مناسبات جديدة",
    awaitingPayment: "بانتظار الدفع",
    activeSubscriptions: "الاشتراكات النشطة",
    outOfStock: "منتجات غير متوفرة",
    partANotProvided: "بانتظار توفير البيانات (Part A).",
  },
  attention: {
    title: "طلبات تحتاج متابعة",
    pendingReview: "تنتظر المراجعة والتأكيد",
    paymentDeadlineSoon: "بانتظار الدفع وتقترب مهلتها",
    dueToday: "تسليمها اليوم",
    prepareStartSoon: "مجدولة يقترب بدء تحضيرها",
    outOfStock: "منتجات نفدت",
    view: "عرض",
  },
  recent: {
    title: "أحدث الطلبات",
    viewAll: "كل الطلبات",
    orderNumber: "رقم الطلب",
    customer: "العميل",
    grandma: "الجدة",
    type: "النوع",
    flags: "مجدول / هدية",
    date: "التاريخ",
    status: "الحالة",
    empty: "لا توجد طلبات بعد",
  },
  upcoming: {
    title: "التسليمات القادمة",
    empty: "لا توجد تسليمات قادمة",
    subscription: "تسليم اشتراك",
    dateKind: {
      delivery: "موعد التسليم",
      shipping: "تاريخ الإرسال",
      event: "تاريخ المناسبة",
    },
  },
} as const
