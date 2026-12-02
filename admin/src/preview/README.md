# src/preview — data for endpoints the Backend has not shipped yet

Only `GET /admin/dashboard` today. The switch is one line per endpoint in
`src/shared/lib/api/endpoint-sources.ts` (`"mock"` → `"api"`).

- Loaded with a dynamic import in `npm run dev` only; a production build does not contain it and
  shows "not available yet" instead.
- Not MSW (Farah, 2026-11-30 and 2026-12-02): no request leaves the page, so this endpoint does not
  appear in the Network tab while it is on "mock".
- The data has the raw Swagger shape and goes through the same mapping as a real response.

When the dashboard is ready: change its line to `"api"`, test, then delete this folder and the mock
branch in `features/dashboard-home/api/dashboard.api.ts`.
