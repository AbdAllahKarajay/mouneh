/**
 * @labels permissionLabels, permissionGroupLabels
 * @feature app
 * @purpose Arabic display labels for the 26 permission keys and their 7 sections (concept.md §12).
 * @rules Labels only — identifiers stay in permissions-config.ts. A missing label falls back
 *        to the identifier, so a new Backend key still renders.
 * @used-by permission-catalog.ts
 */
import { PERMISSIONS as P, type PermissionGroupId, type PermissionKey } from "@/app/config/permissions-config"

export const permissionGroupLabels: Record<PermissionGroupId, string> = {
  dashboard: "الرئيسية",
  orders: "الطلبات",
  products: "المنتجات",
  grandmas: "الجدّات",
  subscriptions: "الاشتراكات",
  customers: "العملاء",
  reports: "التقارير",
}

/** What a permission needs besides itself (as the Backend enforces it). Shown in the picker only. */
export const permissionHints: Partial<Record<PermissionKey, string>> = {
  [P.productsCreateEdit]: "إضافة منتج أو صندوق جديد تحتاج أيضاً «إدارة الأسعار والمخزون»، ونشره يحتاج «تغيير حالة توفر المنتج ونشره». نموذج الصندوق يحتاج «عرض الجدّات».",
  [P.customersViewOrdersSubscriptions]: "تظهر طلبات العميل مع «عرض الطلبات»، واشتراكاته مع «عرض خطط الاشتراك».",
}

export const permissionLabels: Record<PermissionKey, string> = {
  [P.dashboardViewStats]: "عرض الصفحة الرئيسية والإحصائيات",
  [P.dashboardViewAttentionOrders]: "عرض الطلبات التي تحتاج متابعة",
  [P.dashboardViewUpcomingDeliveries]: "عرض التسليمات القادمة",

  [P.ordersView]: "عرض الطلبات وتفاصيلها",
  [P.ordersAcceptReject]: "قبول ورفض الطلبات",
  [P.ordersUpdateStatus]: "تحديث حالة الطلب",
  [P.ordersCancel]: "إلغاء الطلبات",
  [P.ordersManagePaymentShipping]: "متابعة الدفع والشحن وإضافة رقم التتبع",

  [P.productsView]: "عرض المنتجات",
  [P.productsCreateEdit]: "إضافة وتعديل المنتجات",
  [P.productsManagePriceStock]: "إدارة الأسعار والمخزون",
  [P.productsManageAvailabilityPublish]: "تغيير حالة توفر المنتج ونشره",

  [P.grandmasView]: "عرض الجدّات وتفاصيلهن",
  [P.grandmasCreateEdit]: "إضافة وتعديل بيانات الجدة",
  [P.grandmasChangeStatus]: "تغيير حالة الجدة",
  [P.grandmasSetOfMonth]: "تحديد جدة الشهر",

  [P.subscriptionsView]: "عرض خطط الاشتراك والاشتراكات الحالية",
  [P.subscriptionsManagePlans]: "إضافة وتعديل خطط الاشتراك",
  [P.subscriptionsViewDeliveries]: "متابعة التسليمات",
  [P.subscriptionsUpdateDeliveryStatus]: "تحديث حالة التسليمات",

  [P.customersView]: "عرض قائمة العملاء وتفاصيلهم",
  [P.customersViewAddresses]: "عرض عناوين العملاء",
  [P.customersViewOrdersSubscriptions]: "عرض طلبات واشتراكات كل عميل",

  [P.reportsOrdersSales]: "عرض تقارير الطلبات والمبيعات",
  [P.reportsSubscriptions]: "عرض تقارير الاشتراكات",
  [P.reportsGrandmaDues]: "عرض مستحقات الجدّات",
}
