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

import { PERMISSIONS } from "@/app/config/permissions-config"
import { getSidebarItem } from "@/app/config/sidebar-config"
import { RequirePermission } from "@/app/router/guards/RequirePermission"
import { ROUTES } from "@/app/router/paths"
import { sectionRoute } from "@/app/router/route-helpers"
import { GrandmasPage } from "@/features/grandmas/pages/GrandmasPage"
import { productLabels } from "@/features/products/labels"
import { ProductDetailsPage } from "@/features/products/pages/ProductDetailsPage"
import { ProductFormPage } from "@/features/products/pages/ProductFormPage"
import { ProductsPage } from "@/features/products/pages/ProductsPage"
import { GrandmaDuesReportPage } from "@/features/reports/pages/GrandmaDuesReportPage"
import { subscriptionLabels } from "@/features/subscriptions/labels"
import { CustomerSubscriptionsPage } from "@/features/subscriptions/pages/CustomerSubscriptionsPage"
import { SubscriptionCancellationsPage } from "@/features/subscriptions/pages/SubscriptionCancellationsPage"
import { SubscriptionDeliveriesPage } from "@/features/subscriptions/pages/SubscriptionDeliveriesPage"
import { SubscriptionDetailsPage } from "@/features/subscriptions/pages/SubscriptionDetailsPage"
import { SubscriptionPlansPage } from "@/features/subscriptions/pages/SubscriptionPlansPage"
import { SubscriptionIndex, SubscriptionsLayout } from "@/features/subscriptions/pages/SubscriptionsLayout"

export const partARoutes: RouteObject[] = [
  sectionRoute(getSidebarItem(ROUTES.products), [
    { index: true, element: <ProductsPage /> },
    { path: ROUTES.productNew, element: <ProductFormPage mode="create" />, handle: { title: productLabels.new } },
    { path: ROUTES.productEdit, element: <ProductFormPage mode="edit" />, handle: { title: productLabels.edit } },
    { path: ROUTES.productDetails, element: <ProductDetailsPage />, handle: { title: productLabels.details } },
  ]),
  sectionRoute(getSidebarItem(ROUTES.grandmas), [{ index: true, element: <GrandmasPage /> }]),
  sectionRoute(getSidebarItem(ROUTES.subscriptions), [{
    element: <SubscriptionsLayout />,
    children: [
      { index: true, element: <SubscriptionIndex><CustomerSubscriptionsPage /></SubscriptionIndex> },
      {
        element: <RequirePermission requirement={{ requiredPermission: PERMISSIONS.subscriptionsView }} />,
        children: [
          { path: ROUTES.subscriptionPlans, element: <SubscriptionPlansPage />, handle: { title: subscriptionLabels.plans } },
          { path: ROUTES.subscriptionCancellations, element: <SubscriptionCancellationsPage />, handle: { title: subscriptionLabels.cancellations } },
          { path: ROUTES.subscriptionDetails, element: <SubscriptionDetailsPage />, handle: { title: subscriptionLabels.record.detail } },
        ],
      },
      {
        element: <RequirePermission requirement={{ requiredPermission: PERMISSIONS.subscriptionsViewDeliveries }} />,
        children: [
          { path: ROUTES.subscriptionDeliveries, element: <SubscriptionDeliveriesPage />, handle: { title: subscriptionLabels.deliveries } },
        ],
      },
    ],
  }]),
  sectionRoute(getSidebarItem(ROUTES.reports), [{
    element: <RequirePermission requirement={{ requiredPermission: PERMISSIONS.reportsGrandmaDues }} />,
    children: [{ index: true, element: <GrandmaDuesReportPage /> }],
  }]),
]
