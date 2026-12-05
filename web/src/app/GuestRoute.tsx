import { lazy, Suspense } from "react"
import { RouteLoading } from "./RouteLoading"

const GuestPage = lazy(() => import("@/features/auth/pages/GuestPage").then(({ GuestPage }) => ({ default: GuestPage })))

export function GuestRoute() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <GuestPage />
    </Suspense>
  )
}
