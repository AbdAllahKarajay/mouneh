/**
 * @labels dashboardHomeLabels
 * @feature dashboard-home
 * @purpose Arabic UI strings for the dashboard home page.
 * @spec concept.md §14
 */
export const dashboardHomeLabels = {
  title: "الرئيسية",
  noAccess: "لا تملك صلاحية عرض أي جزء من الصفحة الرئيسية.",
  welcome: {
    morning: (name: string) => `صباح الخير، ${name}`,
    evening: (name: string) => `مساء الخير، ${name}`,
    summary: (pending: number, today: number) =>
      pending === 0 && today === 0
        ? "ما في شي مستعجل هلق. يومك هادي."
        : `عندك ${pending} ${pending === 1 ? "طلب" : "طلبات"} بانتظار المراجعة و${today} ${today === 1 ? "تسليم" : "تسليمات"} اليوم.`,
    quick: "اختصارات",
    reviewOrders: "راجع الطلبات الجديدة",
    pendingPill: (n: number) => (n === 0 ? "لا طلبات جديدة" : `${n} ${n === 1 ? "طلب جديد" : "طلبات جديدة"} للمراجعة`),
    todayPill: (n: number) => (n === 0 ? "لا تسليمات اليوم" : `${n} ${n === 1 ? "تسليم" : "تسليمات"} اليوم`),
    upcoming: "التسليمات القادمة",
    allOrders: "كل الطلبات",
    boxes: "الصناديق",
    customers: "العملاء",
  },
  pulse: { title: "نبض المنصة" },
  board: {
    title: "بدها منك هلق",
    open: "افتح",
    allClear: "ولا شي هون، تمام.",
    allPending: "كل الطلبات الجديدة",
  },
  timeline: {
    today: "اليوم",
    tomorrow: "بكرا",
    more: (n: number) => `+${n} كمان`,
  },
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
    viewAll: "عرض الكل",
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
