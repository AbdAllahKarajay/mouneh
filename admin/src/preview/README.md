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
| `data/orders.data.ts` | 6 orders: regular pending, scheduled gift, shipping awaiting payment, event preparing, shipping gift shipped, delivered |
| `data/admins.data.ts` | Super Admin + 3 admins with custom permission sets (one disabled) |
| `data/settings.data.ts` | Zones, shipping countries, companies, roles, system / payment / commission settings, activity log |
| `sources/*.preview.ts` | Same interfaces as the real services; filtering / paging like a Backend would |

## Scope

- **Read** operations work for every implemented Part B page.
- **Admins** (create, edit, permissions, activate/deactivate, delete) work **in memory** so the
  custom-permissions workflow can be tested; changes reset on page reload. Passwords are never stored.
- **All other mutations** (order actions, settings, zones…) fail with
  «هذه العملية غير متاحة في وضع المعاينة» — no fake status transitions or payments.
- Order prices / totals are intentionally absent (financial contract pending — Contract 4).

## Removing it

1. Delete `src/preview/`.
2. In each `features/**/api/*.ts` (and the super-admin `*.ts` modules), replace the final
   `PREVIEW_DATA_ENABLED ? … : …` line with `export const xApi = xHttpApi` and drop the two
   preview imports (search for `TODO: Replace with real API integration`).
3. Remove `PREVIEW_DATA_ENABLED` from `DevPreviewBanner` and `VITE_PREVIEW_DATA` from env files.
