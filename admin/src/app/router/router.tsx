/**
 * @router router
 * @feature app
 * @purpose Route tree of the admin dashboard.
 * @rules - All routes live under /admin, inside AppRoot (AuthProvider).
 *        - Dashboard routes require a session (RequireAuth) and each sidebar route is
 *          protected by its own access requirement (RequirePermission → 403 in place).
 *        - Sidebar routes without a page yet render UnderConstructionPage. When a feature
 *          (Part A or B) adds its page, it replaces that route's `children`.
 * @uses AppRoot, RequireAuth, RequirePermission, DashboardLayout, LoginPage, DashboardHomePage
 * @used-by App
 */
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom"

import { sidebarItems } from "@/app/config/sidebar-config"
import { AppRoot } from "@/app/layouts/AppRoot"
import { DashboardLayout } from "@/app/layouts/DashboardLayout"
import { UnderConstructionPage } from "@/app/pages/UnderConstructionPage"
import { RequireAuth } from "@/app/router/guards/RequireAuth"
import { RequirePermission } from "@/app/router/guards/RequirePermission"
import type { RouteHandle } from "@/app/router/route-handle"
import { ROUTES } from "@/app/router/paths"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { dashboardHomeLabels } from "@/features/dashboard-home/labels"
import { DashboardHomePage } from "@/features/dashboard-home/pages/DashboardHomePage"

/** Protected routes generated from the sidebar config (one guard per section). */
const sectionRoutes: RouteObject[] = sidebarItems
  .filter((item) => item.route !== ROUTES.root)
  .map((item) => ({
    path: item.route,
    element: <RequirePermission requirement={item} />,
    handle: { title: item.label } satisfies RouteHandle,
    children: [{ index: true, element: <UnderConstructionPage /> }],
  }))

export const router = createBrowserRouter([
  {
    element: <AppRoot />,
    children: [
      { path: ROUTES.login, element: <LoginPage /> },
      {
        path: ROUTES.root,
        element: <RequireAuth />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              {
                index: true,
                element: <DashboardHomePage />,
                handle: { title: dashboardHomeLabels.title } satisfies RouteHandle,
              },
              ...sectionRoutes,
              { path: "*", element: <UnderConstructionPage /> },
            ],
          },
        ],
      },
      { path: "*", element: <Navigate to={ROUTES.root} replace /> },
    ],
  },
])
