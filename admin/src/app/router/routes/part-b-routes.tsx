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
 * @uses sectionRoute, pendingRoute, getSidebarItem, ROUTES, OrdersPage, OrderDetailsPage, DeliveryShippingPage
 * @used-by router.tsx
 */
import { Navigate, type RouteObject } from "react-router-dom"

import { getSidebarItem } from "@/app/config/sidebar-config"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import type { RouteHandle } from "@/app/router/route-handle"
import { pendingRoute, sectionRoute } from "@/app/router/route-helpers"
import { DeliveryShippingPage } from "@/features/delivery-shipping/pages/DeliveryShippingPage"
import { OrderDetailsPage } from "@/features/orders/pages/OrderDetailsPage"
import { OrdersPage } from "@/features/orders/pages/OrdersPage"

const titles = appLabels.routeTitles

export const partBRoutes: RouteObject[] = [
  // Orders domain (concept §11.2, plan §8–§9)
  sectionRoute(getSidebarItem(ROUTES.orders), [
    { index: true, element: <OrdersPage /> }, // ADM-10
    pendingRoute(ROUTES.ordersScheduled, titles.ordersScheduled),
    pendingRoute(ROUTES.ordersShipping, titles.ordersShipping),
    pendingRoute(ROUTES.ordersGifts, titles.ordersGifts),
    {
      path: ROUTES.orderDetails,
      element: <OrderDetailsPage />, // ADM-11
      handle: { title: titles.orderDetails } satisfies RouteHandle,
    },
  ]),
  sectionRoute(getSidebarItem(ROUTES.events)),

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

  // Super Admin (concept §12)
  sectionRoute(getSidebarItem(ROUTES.admins)),
  sectionRoute(getSidebarItem(ROUTES.roles)),
  sectionRoute(getSidebarItem(ROUTES.systemSettings)),
  sectionRoute(getSidebarItem(ROUTES.paymentSettings)),
  sectionRoute(getSidebarItem(ROUTES.commission)),
  sectionRoute(getSidebarItem(ROUTES.activityLog)),
]
