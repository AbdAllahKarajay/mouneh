/**
 * @labels dashboardHomeLabels
 * @feature dashboard-home
 * @purpose Arabic UI strings for the dashboard home page.
 * @spec concept.md §14
 */
export const dashboardHomeLabels = {
  title: "الرئيسية",
  noAccess: "لا تملك صلاحية عرض أي جزء من الصفحة الرئيسية.",
  stats: {
    pendingOrders: "الطلبات الجديدة",
    preparingOrders: "قيد التجهيز",
    upcomingDeliveries: "تسليمات قادمة أو مستحقة اليوم",
    activeSubscriptions: "الاشتراكات النشطة",
    unavailableProducts: "منتجات غير متوفرة",
  },
  attention: {
    title: "طلبات تحتاج إجراء",
    pendingReview: "بانتظار المراجعة",
    deliveringToday: "مستحقة اليوم",
    preparationStartingSoon: "حان أو اقترب بدء تحضيرها",
    empty: "لا شيء هنا الآن",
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
    status: "حالة الطلب",
    payment: "حالة الدفع",
    empty: "لا توجد طلبات بعد",
  },
  upcoming: {
    title: "التسليمات القادمة",
    empty: "لا توجد تسليمات قادمة",
    subscription: (id: string) => `تسليم اشتراك #${id}`,
    order: (id: string) => `طلب #${id}`,
  },
} as const
