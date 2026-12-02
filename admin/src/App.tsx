/**
 * @component App
 * @feature app
 * @purpose Root: query cache, router, toasts, and (development only) the Query Devtools.
 * @uses QueryClientProvider, RouterProvider, Toaster
 * @used-by main.tsx
 */
import { QueryClientProvider } from "@tanstack/react-query"
import { lazy, Suspense } from "react"
import { RouterProvider } from "react-router-dom"

import { router } from "@/app/router/router"
import { Toaster } from "@/components/ui/sonner"
import { queryClient } from "@/shared/lib/query/query-client"

// `import.meta.env.DEV` is the constant false in builds, so the devtools are never bundled.
const Devtools = import.meta.env.DEV
  ? lazy(() => import("@tanstack/react-query-devtools").then((module) => ({ default: module.ReactQueryDevtools })))
  : null

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster dir="rtl" position="top-center" theme="light" />
      {Devtools && (
        <Suspense fallback={null}>
          <Devtools buttonPosition="bottom-left" />
        </Suspense>
      )}
    </QueryClientProvider>
  )
}
