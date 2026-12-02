/**
 * @config ENDPOINT_SOURCES
 * @feature shared
 * @purpose The one switch per endpoint: "api" = real Backend, "mock" = not ready on the Backend.
 * @rules - Everything not listed here is always the real Backend.
 *        - When an endpoint becomes ready, change its line to "api"; nothing else changes.
 *        - "mock" serves src/preview/ data in `npm run dev` only. A production build never contains
 *          it: the endpoint answers with a clear "not available yet" error.
 *        - /admin/reports/* are also not ready, but they belong to Part A (no code here).
 * @used-by features/dashboard-home/api/dashboard.api.ts, DevPreviewBanner
 */
export type EndpointSource = "api" | "mock"

export const ENDPOINT_SOURCES: Record<"GET /admin/dashboard", EndpointSource> = {
  "GET /admin/dashboard": "mock",
}
