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
 *        - 2026-11-29 (work split): customers, categories/seasons and boxes moved to Part B, so
 *          Part B removed those three entries here (only change to this file; Part A informed).
 *        - Contract C5: link to a customer's orders with `customerOrdersPath(customerId)`.
 * @uses sectionRoute, getSidebarItem, ROUTES
 * @used-by router.tsx
 */
import type { RouteObject } from "react-router-dom"

import { getSidebarItem } from "@/app/config/sidebar-config"
import { ROUTES } from "@/app/router/paths"
import { sectionRoute } from "@/app/router/route-helpers"
import { GrandmasPage } from "@/features/grandmas/pages/GrandmasPage"
import { productLabels } from "@/features/products/labels"
import { ProductDetailsPage } from "@/features/products/pages/ProductDetailsPage"
import { ProductFormPage } from "@/features/products/pages/ProductFormPage"
import { ProductsPage } from "@/features/products/pages/ProductsPage"

export const partARoutes: RouteObject[] = [
  sectionRoute(getSidebarItem(ROUTES.products), [
    { index: true, element: <ProductsPage /> },
    { path: ROUTES.productNew, element: <ProductFormPage mode="create" />, handle: { title: productLabels.new } },
    { path: ROUTES.productEdit, element: <ProductFormPage mode="edit" />, handle: { title: productLabels.edit } },
    { path: ROUTES.productDetails, element: <ProductDetailsPage />, handle: { title: productLabels.details } },
  ]),
  sectionRoute(getSidebarItem(ROUTES.grandmas), [{ index: true, element: <GrandmasPage /> }]),
  sectionRoute(getSidebarItem(ROUTES.subscriptions)),
  sectionRoute(getSidebarItem(ROUTES.reports)),
]
