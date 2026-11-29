/**
 * @routes partBRoutes
 * @feature app
 * @purpose Route registration for Part B sections: orders (+ details), customers (+ profile),
 *          categories & seasons and boxes (no sidebar items), and the Super Admin pages.
 * @rules - Owned by Part B. A page replaces the under-construction index in its task.
 *        - Scheduled / event / shipping / gift orders are filters on the single orders table
 *          (concept §15), not separate routes.
 *        - Order details need only `orders.view` (Swagger GET /admin/orders/{id}).
 * @uses sectionRoute, getSidebarItem, ROUTES, orders / admins pages
 * @used-by router.tsx
 */
import type { RouteObject } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"

import { getSidebarItem } from "@/app/config/sidebar-config"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import type { RouteHandle } from "@/app/router/route-handle"
import { RequirePermission } from "@/app/router/guards/RequirePermission"
import { sectionRoute } from "@/app/router/route-helpers"
import { CustomerProfilePage } from "@/features/customers/pages/CustomerProfilePage"
import { CustomersPage } from "@/features/customers/pages/CustomersPage"
import { ActivityLogPage } from "@/features/admins/activity-log/pages/ActivityLogPage"
import { AdminsPage } from "@/features/admins/pages/AdminsPage"
import { BoxesPage } from "@/features/boxes/pages/BoxesPage"
import { TaxonomyPage } from "@/features/taxonomy/pages/TaxonomyPage"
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
  sectionRoute(getSidebarItem(ROUTES.customers), [
    { index: true, element: <CustomersPage /> },
    {
      path: ROUTES.customerDetails,
      element: <CustomerProfilePage />,
      handle: { title: titles.customerDetails } satisfies RouteHandle,
    },
  ]),

  // Categories & seasons: guarded like its API reads (products.view | products.create_edit).
  {
    path: ROUTES.taxonomy,
    element: <RequirePermission requirement={{ requiredPermission: [PERMISSIONS.productsView, PERMISSIONS.productsCreateEdit] }} />,
    handle: { title: titles.taxonomy } satisfies RouteHandle,
    children: [{ index: true, element: <TaxonomyPage /> }],
  },

  // Boxes + voice messages: guarded like the products reads (products.view | products.create_edit).
  {
    path: ROUTES.boxes,
    element: <RequirePermission requirement={{ requiredPermission: [PERMISSIONS.productsView, PERMISSIONS.productsCreateEdit] }} />,
    handle: { title: titles.boxes } satisfies RouteHandle,
    children: [{ index: true, element: <BoxesPage /> }],
  },

  // Super Admin only (concept §13)
  sectionRoute(getSidebarItem(ROUTES.admins), [{ index: true, element: <AdminsPage /> }]),
  sectionRoute(getSidebarItem(ROUTES.activityLog), [{ index: true, element: <ActivityLogPage /> }]),
]
