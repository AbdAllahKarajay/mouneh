# Moneh – مونة الجدّات

## Table of Contents

1. [Project Overview](#project-overview)
2. [Project Features](#project-features)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Prerequisites](#prerequisites)
6. [Installation](#installation)
7. [Environment Variables](#environment-variables)
8. [Running Locally](#running-locally)
9. [Backend Integration](#backend-integration)
10. [Mock Mode](#mock-mode)
11. [Available Scripts](#available-scripts)
12. [Production Build](#production-build)
13. [Troubleshooting](#troubleshooting)

## Project Overview

Moneh is an Arabic, right-to-left storefront for traditional homemade pantry products and curated boxes from the grandmothers featured on the platform. Customers can discover makers, place orders, and subscribe to recurring deliveries. A separate administration dashboard supports catalog management, order and subscription operations, and role-based access.

The repository contains two independent React applications. Both use a separately operated backend for live data, authentication, and business rules. Live catalogs, orders, subscriptions, and reports reflect the records available in the connected database, subject to visibility filters and account permissions.

## Project Features

### Customer storefront (`web`)

- Browse and filter products, boxes, and subscription plans. Explore grandmother profiles, recipes, and available audio stories.
- Use a guest cart and a signed-in checkout for regular, scheduled, shipping, and occasion orders. Available payment, delivery, and gifting options depend on the order type and backend configuration.
- Register, sign in, verify an OTP, reset a password, and manage account details and delivery addresses.
- Track order status, submit eligible item reviews, manage notifications, view subscriptions and deliveries, and request eligible cancellations.
- Start electronic payments and follow transaction status. Subscription payments display success, failure, or expiry based on API results and the server's subscription deadline and cancellation state.

### Administration dashboard (`admin`)

- Sign in as an admin or super admin. Sidebar items, page access, and available actions reflect the account's permissions.
- View dashboard metrics and manage orders, including status transitions, payment and shipping information, and customer profiles.
- Manage products, grandmothers, boxes, categories, and seasons. The dashboard includes image uploads and audio-message management.
- Manage subscription plans, customer subscriptions, deliveries, cancellation requests, and eligible refunds.
- Run the grandmother dues report for a selected date range. Super admins can manage administrator access and review the activity log.

### Integration status

- Electronic checkout depends on a configured payment provider. Order checkout can follow an HTTP(S) payment URL when the API supplies one. A dedicated provider return flow is outside the current routing, and the subscription payment UI polls for status. Live OTP delivery and automatic subscription expiry also depend on backend services.
- The reports route currently exposes the grandmother dues report. Order sales and subscription reports appear as permission keys. Dashboard QR generation and box-to-audio linking are outside the current dashboard workflow.
- For backend contract differences and known gaps, see the [storefront backend notes](web/docs/BACKEND_NOTES.md) and [dashboard API integration report](admin/docs/API_INTEGRATION_REPORT.md).

## Tech Stack

Versions below come from the committed lockfiles.

| Technology | `web` | `admin` | Role |
| --- | --- | --- | --- |
| React / React DOM | 19.3.1 | 19.3.1 | Component-based UI and browser rendering |
| TypeScript | 6.0.3 | 6.0.3 | Application and API types |
| Vite / React plugin | 8.4.0 / 6.3.0 | 8.3.8 / 6.3.0 | Development server, API forwarding, and production bundles |
| React Router DOM | 7.18.7 | 7.18.7 | Client-side routing and access guards |
| Tailwind CSS / shadcn / Radix UI | 4.3.5 / 4.23.1 / 1.8.1 | 4.3.5 / 4.23.1 / 1.8.1 | Styling, shared components, and interaction primitives |
| Axios / TanStack Query | 1.21.1 / 5.108.4 | 1.21.1 / 5.108.4 | HTTP clients, queries, mutations, caching, and invalidation |
| Zod | 4.6.7 | 4.6.7 | Form and input validation |
| React Hook Form / Zustand | 7.92.0 / 5.1.0 | — | Storefront forms, session state, and cart state |
| TanStack Table / Recharts | — | 9.3.1 / 3.8.0 | Dashboard data tables and reusable chart components |
| Lucide React / Sonner | 1.82.0 / 2.0.8 | 1.81.0 / 2.0.8 | Icons and toast notifications |
| MSW | 3.0.8 | — | Storefront browser mocks and Node-based API integration tests |
| openapi-typescript / ESLint | 7.13.0 / 10.15.0 | 7.13.0 / 10.15.0 | Contract type generation and static linting |

The storefront uses bundled Cocon Next Arabic fonts and Cairo Variable. The dashboard uses Cairo Variable.

## Project Structure

```text
mouneh/
├── README.md
├── web/                         # Customer storefront
│   ├── docs/api/                # OpenAPI contract and endpoint index
│   ├── public/                  # Fonts, images, video, and MSW worker
│   ├── scripts/                 # API integration test runner and suite
│   ├── src/
│   │   ├── app/                 # Router and application setup
│   │   ├── api/                 # Typed OpenAPI request helpers
│   │   ├── features/            # Catalog, checkout, subscriptions, account, and more
│   │   ├── components/          # Reusable UI and shared components
│   │   ├── layouts/             # Storefront layout
│   │   ├── mocks/               # MSW browser setup, request handlers, and fixtures
│   │   └── shared/              # API client, query keys, auth, cart, and types
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
└── admin/                       # Administration dashboard
    ├── docs/api/                # OpenAPI contract and endpoint index
    ├── public/
    ├── src/
    │   ├── app/                 # Routes, providers, layouts, and permission config
    │   ├── features/            # Orders, products, customers, reports, and more
    │   ├── components/          # Dashboard and UI building blocks
    │   └── shared/              # API client, query helpers, tables, and types
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    └── vite.config.ts
```

Both apps organize domain code by feature. A feature groups its pages, components, hooks, service calls, and types as needed. Shared infrastructure lives under `src/shared/`, and `@/` resolves to the current application's `src/`. Each app has its own `package-lock.json`.

## Prerequisites

- Git and npm.
- Node.js 22.13 or later in the 22.x line for the locked Vite and ESLint versions. Node.js 22.19 and npm 10.9 were used for repository checks.
- A modern browser. Storefront Mock Mode requires Service Worker support on localhost or HTTPS.
- For live data, a reachable Moneh backend serving `/api/v1` with the records needed for the flows you want to exercise. Signed-in storefront features require a customer session, and dashboard data requires an admin or super admin account provisioned by that backend.

## Installation

From a terminal, clone the repository and install dependencies from each lockfile.

```bash
git clone https://github.com/farahAlHawari/mouneh
cd mouneh
npm --prefix web ci
npm --prefix admin ci
```

Create a local environment file for each app. For Bash or Git Bash, use the following commands.

```bash
cp web/.env.example web/.env.local
cp admin/.env.example admin/.env.local
```

On PowerShell, use these equivalents.

```powershell
Copy-Item web/.env.example web/.env.local
Copy-Item admin/.env.example admin/.env.local
```

Keep local overrides in the ignored `.env.local` files. Update the values below for the mode you need.

## Environment Variables

### Storefront (`web/.env.local`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API base URL in live mode. Defaults to `/api/v1`. Keep it relative to use Vite forwarding in development. |
| `VITE_USE_MOCKS` | Preferred explicit switch. In development, `true` enables MSW and any other defined value disables it. |
| `VITE_API_MOCKING` | Fallback switch used when `VITE_USE_MOCKS` is unset. Mocking is enabled in development unless this value is `false`. |
| `DEV_API_TARGET` | Optional upstream origin for Vite's development proxy. Takes precedence over `API_PROXY_TARGET`. |
| `API_PROXY_TARGET` | Fallback proxy origin. Vite uses `http://localhost:3000` when both proxy settings are empty. |

Safe example for a local backend.

```dotenv
VITE_API_BASE_URL=/api/v1
VITE_USE_MOCKS=false
DEV_API_TARGET=http://localhost:3000
```

### Dashboard (`admin/.env.local`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API base URL. A nonempty value is required to send API requests. Use `/api/v1` with the development proxy. |
| `DEV_API_TARGET` | Optional upstream origin for Vite forwarding of `/api` and `/media`. Set it explicitly for a relative base URL. |
| `VITE_DEV_PREVIEW_ROLE` | Optional development-only role. Accepts `admin` or `super_admin`. Leave empty to use real sign-in. |
| `VITE_DEV_PREVIEW_PERMISSIONS` | Optional comma-separated permission keys for the `admin` preview role. See the [permission configuration](admin/src/app/config/permissions-config.ts). |

Safe example for real admin sign-in against a local backend.

```dotenv
VITE_API_BASE_URL=/api/v1
DEV_API_TARGET=http://localhost:3000
VITE_DEV_PREVIEW_ROLE=
VITE_DEV_PREVIEW_PERMISSIONS=
```

For either app, a deployed backend can be used during development by setting `DEV_API_TARGET` to its origin, such as `https://api.example.com`, while keeping `VITE_API_BASE_URL=/api/v1`. The storefront also needs `VITE_USE_MOCKS=false`.

Restart Vite after changing environment settings. Mode-specific files such as `.env.production` take precedence over `.env.local`, and values set in the shell take precedence over files. `VITE_*` values are exposed to browser code. Use them for public configuration and keep credentials and provider secrets on the backend.

## Running Locally

Run these commands from the repository root in separate terminals.

```bash
npm --prefix web run dev
npm --prefix admin run dev
```

| Application | Default URL | Notes |
| --- | --- | --- |
| Storefront | [http://localhost:5173](http://localhost:5173) | Uses the next available port if 5173 is occupied. Follow the URL printed by Vite. |
| Dashboard | [http://localhost:5174/admin](http://localhost:5174/admin) | Port 5174 is strict. The sign-in route is [http://localhost:5174/admin/login](http://localhost:5174/admin/login). |
| Local backend | `http://localhost:3000/api/v1` | Example API base behind the development proxy. Start the backend separately for live access. |

Open the storefront with Mock Mode for a walkthrough without a backend. To use live data, start the backend, check the proxy target, and use an account appropriate to the app.

## Backend Integration

- **Storefront.** Feature service calls use the [typed request helper](web/src/api/contract.ts) or shared services backed by the [Axios client](web/src/shared/api/api-client.ts). Protected requests attach the access token. The client handles eligible `401` responses through refresh-token rotation and retries. With a relative API base, Vite forwards `/api` and `/media` to the configured backend. The storefront also supports the development alias `/backend/v1`, which is forwarded as `/api/v1`.
- **Dashboard.** Feature services use the [dashboard Axios client](admin/src/shared/lib/api/api-client.ts) for API requests and session refresh. The auth flow reads role and permissions through `GET /me`. The UI uses those permissions for navigation, guards, and actions. The backend authorizes requests. Vite forwards `/api` and `/media` when a development target is configured.
- **Server state.** Both apps use TanStack Query for fetching, caching, and invalidation after mutations. The subscription payment flow follows API-confirmed transaction and subscription states. Lists use the documented response shapes, including `{ data, meta }` for paginated endpoints.
- **API contracts.** The [storefront OpenAPI file](web/docs/api/swagger.yaml) and [dashboard OpenAPI file](admin/docs/api/swagger.yaml) are both API version 3.4.0 in this checkout. `openapi-typescript` generates `src/shared/types/api/schema.d.ts` separately in each app. After an approved contract update, run that app's `gen:api-types` script and review the generated changes.
- **Live data.** The backend supplies records and decides access, prices, fees, payment status, and allowed transitions. A reachable backend with an empty database or an account lacking access can produce empty screens or authorization errors.

## Mock Mode

### Storefront MSW

Set `VITE_USE_MOCKS=true` in `web/.env.local` and start or restart the storefront with `npm run dev`. The browser worker intercepts `/api/v1` and serves synthetic fixtures for the catalog, authentication, account, orders, payments, subscriptions, and notifications. Mock state is separate from the backend database.

- Open `/products`, `/grandmas`, or `/subscriptions` to explore public fixtures.
- For authenticated flows, see the development-only demo accounts and OTP fixture in [auth-fixtures.ts](web/src/features/auth/mocks/auth-fixtures.ts).
- In a disposable browser session, try `/cart?demo=regular` to fill the cart for a checkout walkthrough. The supported values are `regular`, `scheduled`, `shipping`, and `event`. This replaces the current cart.

To switch to the real backend, set `VITE_USE_MOCKS=false`, configure the API URL and proxy target, restart Vite, and sign in with a real backend account. Use a fresh browser session if mock login or cart data persists. The browser worker is enabled only during development.

### Dashboard shell preview

The dashboard uses live API data. For a development-only walkthrough of navigation and permissions, set the following values in `admin/.env.local` and restart Vite.

```dotenv
VITE_API_BASE_URL=
VITE_DEV_PREVIEW_ROLE=admin
VITE_DEV_PREVIEW_PERMISSIONS=dashboard.view_stats,orders.view
```

Preview provides an in-memory session for the layout and route guards without issuing an API token or creating domain records. An empty API base keeps the preview disconnected. Restore the API URL and clear the preview role to return to live sign-in.

## Available Scripts

Run scripts from the matching app directory or use `npm --prefix web run <script>` and `npm --prefix admin run <script>` from the repository root.

| Script | `web` | `admin` | What it does |
| --- | --- | --- | --- |
| `npm run dev` | Yes | Yes | Starts Vite in development mode. |
| `npm run build` | Yes | Yes | Runs `tsc -b` and builds production assets with Vite. |
| `npm run preview` | Yes | Yes | Serves the built app for local inspection, by default on port 4173. |
| `npm run lint` | Yes | Yes | Runs ESLint over the app. |
| `npm run gen:api-types` | Yes | Yes | Generates API types from that app's `docs/api/swagger.yaml`. |
| `npm run api:types` | Yes | — | Storefront alias for `gen:api-types`. |
| `npm run api:test` | Yes | — | Runs the storefront HTTP integration suite with Node and MSW. It covers API contracts and client behavior using fixtures. |

The dashboard currently reports one lint error from the React hook rule `react-hooks/set-state-in-effect` in the legacy chart component. [Chart source](admin/src/components/chart-area-interactive.tsx)

The dashboard's [manual test scenarios](admin/docs/TEST_SCENARIOS.md) cover flows that require a running backend and appropriate credentials.

## Production Build

1. Set the public API base URL for each app before building. Both apps ship a `.env.production` with an absolute API URL. Use an ignored `.env.production.local` file or a build environment variable for a different deployment. For example, use `VITE_API_BASE_URL=https://api.example.com/api/v1` if that is the supported public API base.
2. Build both apps from the repository root.

   ```bash
   npm --prefix web run build
   npm --prefix admin run build
   ```

3. Preview each build locally on its own port.

   ```bash
   npm --prefix web run preview -- --port 4173 --strictPort
   npm --prefix admin run preview -- --port 4174 --strictPort
   ```

   Open [the storefront preview](http://localhost:4173) and [the dashboard preview](http://localhost:4174/admin). The preview serves the generated builds, so API requests use the compiled API URL. Cross-origin calls still need backend CORS support.

4. Deploy `web/dist/` and `admin/dist/` as separate static site artifacts. Configure the admin host to serve the dashboard JavaScript and CSS assets and to handle deep links under `/admin`. Give each SPA an `index.html` fallback for its client-side routes, while keeping API and media requests routed to their intended server. When deploying both apps on one origin, map assets to their corresponding build as well as routing the dashboard pages under `/admin`.
5. Check backend reachability and database content from the deployed origins. For cross-origin requests, allow each deployed frontend origin in the backend CORS configuration. Rebuild whenever the public API URL changes.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Network error, proxy connection refused, or API response is HTML | Confirm the backend is listening at the configured origin. Inspect the request URL in the Network panel. For development forwarding, use a relative `/api/v1` base and set `DEV_API_TARGET` to an origin without the API suffix. Set the target explicitly for the dashboard. |
| Browser reports a CORS error | During development, send requests through the app's Vite proxy. For deployed sites or previews using an absolute API URL, ask the backend operator to allow the exact frontend origin, including its scheme and port. |
| Empty catalog, dashboard, or report | Confirm the app is in the intended mode and environment. Check for records that match the filters and date range, satisfy the visibility or availability requirements, and are accessible to the signed-in account. |
| `401` or `403` on a dashboard request | Clear the preview role for real sign-in, sign in again if the session expired, and verify that the backend account has the required permission. Preview sessions have no backend credentials. |
| Storefront keeps showing fixtures or the MSW worker fails to start | Check `VITE_USE_MOCKS` and conflicting shell values, then restart Vite. Use localhost or HTTPS with Service Workers enabled. When switching modes, try a fresh browser profile or unregister the old worker and clear the site's local data. |
| Electronic payment stays pending | Inspect the transaction and subscription responses. Processing depends on the configured provider and backend status updates. Subscription expiry feedback depends on the backend updating the subscription after its deadline. |
| Dashboard startup reports port 5174 is in use | Stop the server already using that port or select another with `npm --prefix admin run dev -- --port 5175`. |
| Build works but refreshing a deployed route returns 404 | Configure the static host's SPA fallback to serve the correct app's `index.html` for routes such as `/account/orders` and `/admin/orders`. |

For additional project context, see the [storefront concept](web/docs/concept.md), [storefront endpoint index](web/docs/api/ENDPOINTS.md), and [dashboard endpoint index](admin/docs/api/ENDPOINTS.md).
