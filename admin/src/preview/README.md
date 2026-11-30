# src/preview — TEMPORARY UI preview data

> **Temporary.** Approved exception to the No Mock rule (Farah, 2026-11-28) to preview the
> implemented pages with a small amount of realistic data. **TODO: Replace with real API
> integration** and delete this folder.

## How it works

- Enabled only with `npm run dev` **and** `VITE_PREVIEW_DATA=true` in `admin/.env.local`
  (`src/preview/preview-mode.ts`). In production builds the switch is the constant `false`.
- The data has the **exact raw Swagger shapes** (typed with the generated `@/shared/types/api`), so
  it goes through the same mapping as the Backend responses. Pages and hooks cannot tell the
  difference.
- Each feature API service has one raw `transport` and exactly one switch line:

  ```ts
  // TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
  const transport: OrdersTransport = PREVIEW_DATA_ENABLED ? ordersPreviewTransport : ordersHttpTransport
  ```

- No network interception, no MSW, no mocking library, nothing sent anywhere (Farah, 2026-11-30).

## Switch points (7)

| Feature | File |
|---|---|
| orders | `features/orders/api/orders.api.ts` |
| home | `features/dashboard-home/api/dashboard.api.ts` |
| customers | `features/customers/api/customers.api.ts` |
| categories / seasons | `features/taxonomy/api/taxonomy.api.ts` |
| boxes / voice messages | `features/boxes/api/boxes.api.ts` |
| admins | `features/admins/api/admins.api.ts` |
| activity log | `features/admins/activity-log/activity-log.ts` |

To see a page with the real Backend instead: set `VITE_PREVIEW_DATA=` (empty) and `VITE_API_BASE_URL`.

## Contents

| File | What |
|---|---|
| `data/orders.data.ts` | 7 orders (raw `AdminOrder`), 3 grandmas, 4 customers, zones |
| `data/admins.data.ts` | Super Admin + 3 admins (raw `AdminUser`) and the 26-permission catalogue with ids |
| `data/activity-log.data.ts` | 5 entries (raw `ActivityLog`) |
| `data/taxonomy.data.ts` | 4 categories, 3 seasons |
| `data/products.data.ts` | 5 products, 2 boxes (raw `AdminProduct`), 3 voice messages |
| `sources/*.preview.ts` | Same raw transports as the real services; filtering / paging like a Backend would |

## Scope

- **Read** operations work for every implemented Part B page.
- **Admins** (create, edit, permissions, activate/deactivate) work **in memory**; changes reset
  on page reload. Passwords are never stored.
- **All other mutations** (orders, categories / seasons, boxes, images, voice messages) fail with
  «هذه العملية غير متاحة في وضع المعاينة» — no fake status transitions or payments.
- Replacement by MSW handlers aligned with the Swagger is pending (IMPLEMENTATION_PLAN §12 Q20).

## Removing it

1. Delete `src/preview/`.
2. In each switch point above, replace the line with `const transport = xHttpTransport` and drop the
   two preview imports (search for `TODO: Replace with real API integration`).
3. Remove `PREVIEW_DATA_ENABLED` from `DevPreviewBanner` and `VITE_PREVIEW_DATA` from env files.
