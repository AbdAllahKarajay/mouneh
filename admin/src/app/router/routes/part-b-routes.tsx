/**
 * @routes partBRoutes
 * @feature app
 * @purpose Route registration for Part B sections: orders (+ details and filtered views),
 *          events, delivery & shipping, and Super Admin pages.
 * @rules - Owned by Part B. Pages replace the `pendingRoute` / index placeholders in their task
 *          (ADM-10 orders, ADM-11 details, ADM-12 delivery, ADM-22 views, ADM-31+ super admin).
 *        - Filtered views (scheduled, shipping, gifts) live under /admin/orders and reuse the
 *          Orders feature (plan §9); they inherit the orders permission.
 *        - Static view paths are declared before `:orderId` for readability; React Router
 *          ranks static segments above dynamic ones anyway.
 * @uses sectionRoute, getSidebarItem, ROUTES, orders / delivery / super-admin pages
 * @used-by router.tsx
 */
import { Navigate, type RouteObject } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { getSidebarItem } from "@/app/config/sidebar-config"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import type { RouteHandle } from "@/app/router/route-handle"
import { RequirePermission } from "@/app/router/guards/RequirePermission"
import { sectionRoute } from "@/app/router/route-helpers"
import { DeliveryShippingPage } from "@/features/delivery-shipping/pages/DeliveryShippingPage"
import { OrderDetailsPage } from "@/features/orders/pages/OrderDetailsPage"
import { OrdersPage } from "@/features/orders/pages/OrdersPage"
import { ActivityLogPage } from "@/features/super-admin/activity-log/pages/ActivityLogPage"
import { AdminsPage } from "@/features/super-admin/admins/pages/AdminsPage"
import { CommissionPage } from "@/features/super-admin/commission/pages/CommissionPage"
import { PaymentSettingsPage } from "@/features/super-admin/payment-settings/pages/PaymentSettingsPage"
import { SystemSettingsPage } from "@/features/super-admin/system-settings/pages/SystemSettingsPage"

const titles = appLabels.routeTitles

export const partBRoutes: RouteObject[] = [
  // Orders domain (concept §11.2, plan §8–§9)
  sectionRoute(getSidebarItem(ROUTES.orders), [
    { index: true, element: <OrdersPage key="all" view="all" /> }, // ADM-10
    // Filtered views (ADM-22): same page, fixed filters. `key` resets view state on switch.
    {
      path: ROUTES.ordersScheduled,
      element: <OrdersPage key="scheduled" view="scheduled" />,
      handle: { title: titles.ordersScheduled } satisfies RouteHandle,
    },
    {
      path: ROUTES.ordersShipping,
      element: <OrdersPage key="shipping" view="shipping" />,
      handle: { title: titles.ordersShipping } satisfies RouteHandle,
    },
    {
      path: ROUTES.ordersGifts,
      element: <OrdersPage key="gifts" view="gifts" />,
      handle: { title: titles.ordersGifts } satisfies RouteHandle,
    },
    {
      // Details need their own permission (orders.view_details) on top of orders.view.
      path: ROUTES.orderDetails,
      element: <RequirePermission requirement={{ requiredPermission: PERMISSIONS.ordersViewDetails }} />,
      handle: { title: titles.orderDetails } satisfies RouteHandle,
      children: [{ index: true, element: <OrderDetailsPage /> }], // ADM-11 (+ ADM-20/21/23)
    },
  ]),
  sectionRoute(getSidebarItem(ROUTES.events), [
    { index: true, element: <OrdersPage key="events" view="events" /> }, // ADM-22
  ]),

  // Delivery & shipping (concept §11.9: one section, two tabs)
  sectionRoute(getSidebarItem(ROUTES.deliveryShipping), [
    { index: true, element: <Navigate to={ROUTES.deliveryLocal} replace /> }, // ADM-12
    {
      path: ROUTES.deliveryLocal,
      element: <DeliveryShippingPage tab="local" />,
      handle: { title: titles.deliveryLocal } satisfies RouteHandle,
    },
    {
      path: ROUTES.deliveryInternational,
      element: <DeliveryShippingPage tab="international" />,
      handle: { title: titles.deliveryInternational } satisfies RouteHandle,
    },
  ]),

  // Super Admin (concept §12) — Stage 3
  sectionRoute(getSidebarItem(ROUTES.admins), [{ index: true, element: <AdminsPage /> }]), // ADM-31
  sectionRoute(getSidebarItem(ROUTES.systemSettings), [{ index: true, element: <SystemSettingsPage /> }]), // ADM-33
  sectionRoute(getSidebarItem(ROUTES.paymentSettings), [{ index: true, element: <PaymentSettingsPage /> }]), // ADM-34
  sectionRoute(getSidebarItem(ROUTES.commission), [{ index: true, element: <CommissionPage /> }]), // ADM-35
  sectionRoute(getSidebarItem(ROUTES.activityLog), [{ index: true, element: <ActivityLogPage /> }]), // ADM-36
]
