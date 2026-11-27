/**
 * @routes partARoutes
 * @feature app (integration point — Contract 8)
 * @purpose Registration point for Part A sections inside the shared dashboard router.
 * @rules - OWNED BY PART A. Part B created this file only as the agreed integration point
 *          and does not change Part A entries afterwards.
 *        - Part A registers its pages by passing children to `sectionRoute`, e.g.
 *            sectionRoute(getSidebarItem(ROUTES.products), [
 *              { index: true, element: <ProductsPage /> },
 *              { path: "/admin/products/:productId", element: <ProductDetailsPage /> },
 *            ])
 *          The guard and title come from the sidebar item, so protection stays consistent.
 *        - Paths are PROVISIONAL (ROUTES in paths.ts) until Part A confirms them.
 *        - Contract 5: link to a customer's orders with `customerOrdersPath(customerId)`.
 * @uses sectionRoute, getSidebarItem, ROUTES
 * @used-by router.tsx
 */
import type { RouteObject } from "react-router-dom"

import { getSidebarItem } from "@/app/config/sidebar-config"
import { ROUTES } from "@/app/router/paths"
import { sectionRoute } from "@/app/router/route-helpers"

export const partARoutes: RouteObject[] = [
  sectionRoute(getSidebarItem(ROUTES.grandmas)),
  sectionRoute(getSidebarItem(ROUTES.products)),
  sectionRoute(getSidebarItem(ROUTES.categories)),
  sectionRoute(getSidebarItem(ROUTES.subscriptions)),
  sectionRoute(getSidebarItem(ROUTES.boxes)),
  sectionRoute(getSidebarItem(ROUTES.customers)),
  sectionRoute(getSidebarItem(ROUTES.reports)),
]
