# src/preview — TEMPORARY UI preview data

> **Temporary.** Approved exception to the No Mock rule (Farah, 2026-11-28) to preview the
> implemented pages with a small amount of realistic data. **TODO: Replace with real API
> integration** and delete this folder.

## How it works

- Enabled only with `npm run dev` **and** `VITE_PREVIEW_DATA=true` in `admin/.env.local`
  (`src/preview/preview-mode.ts`). In production builds the switch is the constant `false`.
- Each feature API service keeps its real HTTP implementation and ends with one switch:

  ```ts
  // TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
  export const ordersApi: OrdersApi = PREVIEW_DATA_ENABLED ? ordersPreviewApi : ordersHttpApi
  ```

  Pages and hooks are unchanged; they cannot tell where the data comes from.
- No network interception, no MSW, no mocking library, nothing sent anywhere.

## Contents

| File | What |
|---|---|
| `data/orders.data.ts` | 7 orders in the raw Swagger `AdminOrder` shape: regular pending (cash), scheduled gift, shipping pending + paid, event preparing, shipping gift out for delivery, delivered, cancelled + refunded; plus 3 grandmas for the filter |
| `data/admins.data.ts` | Super Admin + 3 admins with permission sets from the 26 keys (one disabled) |
| `data/activity-log.data.ts` | A few activity entries |
| `sources/*.preview.ts` | Same interfaces as the real transports (orders, dashboard: raw Swagger shapes; admins, activity log: pre-Swagger shapes until ADM-60/62) |

## Scope

- **Read** operations work for every implemented Part B page.
- **Admins** (create, edit, permissions, activate/deactivate) work **in memory**; changes reset
  on page reload. Passwords are never stored.
- **All other mutations** (order actions…) fail with
  «هذه العملية غير متاحة في وضع المعاينة» — no fake status transitions or payments.
- Replacement by MSW handlers aligned with the Swagger is pending (IMPLEMENTATION_PLAN §12 Q20).

## Removing it

1. Delete `src/preview/`.
2. In each `features/**/api/*.ts` (and `features/admins/activity-log/activity-log.ts`), replace the
   `PREVIEW_DATA_ENABLED ? … : …` line with the HTTP implementation and drop the two preview
   imports (search for `TODO: Replace with real API integration`).
3. Remove `PREVIEW_DATA_ENABLED` from `DevPreviewBanner` and `VITE_PREVIEW_DATA` from env files.
