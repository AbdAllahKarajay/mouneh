/**
 * @router router
 * @feature app
 * @purpose Route tree of the admin dashboard.
 * @rules All routes live under /admin. Dashboard pages render inside DashboardLayout.
 *        Route guards are added in ADM-02 / ADM-04. Part A routes are registered by Part A.
 * @uses DashboardLayout, LoginPage, DashboardHomePage
 * @used-by App
 */
import { createBrowserRouter, Navigate } from "react-router-dom"

import { DashboardLayout } from "@/app/layouts/DashboardLayout"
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
    ],
  },
  { path: "*", element: <Navigate to={ROUTES.root} replace /> },
])
