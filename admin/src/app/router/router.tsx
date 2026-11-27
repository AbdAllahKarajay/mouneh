/**
 * @router router
 * @feature app
 * @purpose Route tree of the admin dashboard.
 * @rules All routes live under /admin. Dashboard pages render inside DashboardLayout.
 *        Guards (RequireAuth, RequirePermission) are wired in ADM-04 with the real login.
 *        Routes without a page yet fall back to UnderConstructionPage (inside the layout).
 *        Part A registers its own routes and pages.
 * @uses DashboardLayout, LoginPage, DashboardHomePage, UnderConstructionPage
 * @used-by App
 */
import { createBrowserRouter, Navigate } from "react-router-dom"

import { DashboardLayout } from "@/app/layouts/DashboardLayout"
import { UnderConstructionPage } from "@/app/pages/UnderConstructionPage"
import type { RouteHandle } from "@/app/router/route-handle"
import { ROUTES } from "@/app/router/paths"
import LoginPage from "@/app/login/page"
import { dashboardHomeLabels } from "@/features/dashboard-home/labels"
import { DashboardHomePage } from "@/features/dashboard-home/pages/DashboardHomePage"

export const router = createBrowserRouter([
  { path: ROUTES.login, element: <LoginPage /> },
  {
    path: ROUTES.root,
    element: <DashboardLayout />,
    children: [
      {
        index: true,
        element: <DashboardHomePage />,
        handle: { title: dashboardHomeLabels.title } satisfies RouteHandle,
      },
      { path: "*", element: <UnderConstructionPage /> },
    ],
  },
  { path: "*", element: <Navigate to={ROUTES.root} replace /> },
])
