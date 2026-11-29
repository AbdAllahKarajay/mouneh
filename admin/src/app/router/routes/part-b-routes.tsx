/**
 * @routes partBRoutes
 * @feature app
 * @purpose Route registration for Part B sections: orders (+ details), customers, and the
 *          Super Admin pages (admins, activity log).
 * @rules - Owned by Part B. A page replaces the under-construction index in its task.
 *        - Scheduled / event / shipping / gift orders are filters on the single orders table
 *          (concept §15), not separate routes.
 *        - Order details need only `orders.view` (Swagger GET /admin/orders/{id}).
 * @uses sectionRoute, getSidebarItem, ROUTES, orders / admins pages
 * @used-by router.tsx
 */
import type { RouteObject } from "react-router-dom"

import { getSidebarItem } from "@/app/config/sidebar-config"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import type { RouteHandle } from "@/app/router/route-handle"
import { sectionRoute } from "@/app/router/route-helpers"
import { ActivityLogPage } from "@/features/admins/activity-log/pages/ActivityLogPage"
import { AdminsPage } from "@/features/admins/pages/AdminsPage"
import { OrderDetailsPage } from "@/features/orders/pages/OrderDetailsPage"
import { OrdersPage } from "@/features/orders/pages/OrdersPage"

const titles = appLabels.routeTitles

export const partBRoutes: RouteObject[] = [
  sectionRoute(getSidebarItem(ROUTES.orders), [
    { index: true, element: <OrdersPage /> },
    {
      path: ROUTES.orderDetails,
      element: <OrderDetailsPage />,
      handle: { title: titles.orderDetails } satisfies RouteHandle,
    },
  ]),
  sectionRoute(getSidebarItem(ROUTES.customers)), // ADM-50 / ADM-51

  // Super Admin only (concept §13)
  sectionRoute(getSidebarItem(ROUTES.admins), [{ index: true, element: <AdminsPage /> }]),
  sectionRoute(getSidebarItem(ROUTES.activityLog), [{ index: true, element: <ActivityLogPage /> }]),
]
