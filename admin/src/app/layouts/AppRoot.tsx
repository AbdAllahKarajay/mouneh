/**
 * @component AppRoot
 * @feature app
 * @purpose Root route element: mounts app-wide providers that need the router context.
 * @uses AuthProvider, Outlet
 * @used-by router.tsx
 */
import { Outlet } from "react-router-dom"

import { AuthProvider } from "@/app/providers/AuthProvider"

export function AppRoot() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  )
}
