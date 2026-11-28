/**
 * @router router
 * @feature app
 * @purpose Route tree of the admin dashboard.
 * @rules - All routes live under /admin, inside AppRoot (AuthProvider).
 *        - Dashboard routes require a session (RequireAuth); each section is guarded by its
 *          sidebar access requirement (RequirePermission → 403 in place).
 *        - Section routes are registered per owner: routes/part-b-routes.tsx (Part B) and
 *          routes/part-a-routes.tsx (Part A, Contract 8). Do not add sections here.
 *        - Unknown /admin paths render UnderConstructionPage inside the layout.
 * @uses AppRoot, RequireAuth, HomeGate, DashboardLayout, LoginPage, DashboardHomePage,
 *       partBRoutes, partARoutes
 * @used-by App
 */
import { createBrowserRouter, Navigate } from "react-router-dom"

import { AppRoot } from "@/app/layouts/AppRoot"
import { DashboardLayout } from "@/app/layouts/DashboardLayout"
import { UnderConstructionPage } from "@/app/pages/UnderConstructionPage"
import { HomeGate } from "@/app/router/guards/HomeGate"
import { RequireAuth } from "@/app/router/guards/RequireAuth"
import type { RouteHandle } from "@/app/router/route-handle"
import { ROUTES } from "@/app/router/paths"
import { partARoutes } from "@/app/router/routes/part-a-routes"
import { partBRoutes } from "@/app/router/routes/part-b-routes"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { dashboardHomeLabels } from "@/features/dashboard-home/labels"
import { DashboardHomePage } from "@/features/dashboard-home/pages/DashboardHomePage"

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
                element: (
                  <HomeGate>
                    <DashboardHomePage />
                  </HomeGate>
                ),
                handle: { title: dashboardHomeLabels.title } satisfies RouteHandle,
              },
              ...partBRoutes,
              ...partARoutes,
              { path: "*", element: <UnderConstructionPage /> },
            ],
          },
        ],
      },
      { path: "*", element: <Navigate to={ROUTES.root} replace /> },
    ],
  },
])
