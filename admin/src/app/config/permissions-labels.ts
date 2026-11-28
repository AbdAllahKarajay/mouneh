/**
 * @labels permissionLabels, permissionGroupLabels
 * @feature app
 * @purpose Arabic display labels for permission identifiers and their groups.
 * @rules Labels only — identifiers stay in permissions-config.ts. A missing label falls back
 *        to the identifier, so new Backend keys still render.
 * @used-by permission-catalog.ts
 */
import { PERMISSIONS as P, type PermissionGroupId, type PermissionKey } from "@/app/config/permissions-config"

export const permissionGroupLabels: Record<PermissionGroupId, string> = {
  dashboard: "الرئيسية",
  orders: "الطلبات",
  events: "المناسبات",
  delivery_shipping: "التوصيل والشحن",
  admins: "إدارة المدراء",
  part_a: "أقسام الكتالوج والعملاء (Part A)",
}

export const permissionLabels: Record<PermissionKey, string> = {
  [P.dashboardView]: "عرض لوحة الإحصائيات",

  [P.ordersView]: "عرض الطلبات",
  [P.ordersViewDetails]: "عرض تفاصيل الطلب",
  [P.ordersApprove]: "قبول الطلبات",
  [P.ordersReject]: "رفض الطلبات",
  [P.ordersUpdateStatus]: "تحديث حالة الطلب والشحن",
  [P.ordersCancel]: "إلغاء الطلبات",

  [P.eventsView]: "عرض طلبات المناسبات",

  [P.deliveryView]: "عرض إعدادات التوصيل",
  [P.deliveryManage]: "إدارة إعدادات التوصيل",
  [P.shippingView]: "عرض معلومات الشحن",
  [P.shippingManage]: "إدارة إعدادات الشحن",

  [P.adminsView]: "عرض المدراء",
  [P.adminsCreate]: "إضافة مدراء",
  [P.adminsEdit]: "تعديل المدراء وتفعيلهم",
  [P.adminsDelete]: "حذف المدراء",
  [P.adminsManagePermissions]: "إدارة صلاحيات المدراء",

  [P.grandmasView]: "عرض الجدّات",
  [P.productsView]: "عرض المنتجات",
  [P.categoriesView]: "عرض التصنيفات والمواسم",
  [P.subscriptionsView]: "عرض الاشتراكات",
  [P.boxesView]: "عرض الصناديق والهدايا",
  [P.customersView]: "عرض العملاء",
  [P.reportsView]: "عرض التقارير",
}
