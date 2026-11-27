# API Contract — Admin Auth

> **Status: PROPOSED (Part B).** Not confirmed by the Backend. Nothing here is mocked;
> the dashboard calls these endpoints only when `VITE_API_BASE_URL` is set.
> Change paths in `src/features/auth/api/auth.endpoints.ts` and shapes in
> `src/shared/types/auth.ts` only.

## Transport

| Item | Proposal |
|---|---|
| Base URL | `VITE_API_BASE_URL` (see `.env.example`) |
| Session | httpOnly cookie set by the Backend. Requests use `withCredentials: true`. The UI stores **no token**. |
| Refresh token | Not defined → not implemented (IMPLEMENTATION_PLAN §7.4). |
| CORS | Backend must allow the dashboard origin with credentials. |

If the Backend prefers bearer tokens, only `src/shared/lib/api/api-client.ts` changes.

## Endpoints

### `POST /admin/auth/login`

Request:

```json
{ "email": "string", "password": "string" }
```

> Identifier is **email** pending confirmation (§7.1: "Email أو Username حسب Backend Contract").
> Switch in `login.schema.ts` + `LoginCredentials` if it becomes `username`.

Response `200` → `AuthSession`:

```json
{
  "user": { "id": "string", "name": "string", "email": "string (optional)" },
  "role": "admin | super_admin",
  "permissions": ["orders", "delivery_settings", "..."]
}
```

Errors: `401` wrong credentials · `403` account disabled · `422` invalid input · `5xx`.

### `GET /admin/auth/me`

Restores the session on page load. Response `200` → `AuthSession`. `401` → not signed in.

### `POST /admin/auth/logout`

Ends the session (clears the cookie). Response `204`.

## Frontend behavior

| Case | Behavior |
|---|---|
| No `VITE_API_BASE_URL` | Every call fails with `not_configured`; login shows «الخدمة غير متصلة بعد». |
| `401` on `me` | Anonymous → login page. |
| `401` on any other call | Session cleared (global handler) → login, keeping `state.from`. |
| `403` | Route/action shows Access Denied (403 page in place). |
| Network / timeout / 5xx | Arabic error message, retry where applicable. |
| Logout failure | Local session is cleared anyway and the user is sent to login. |

## Open points (need Backend / Farah)

1. Email vs username (§15 Q5).
2. Official permission keys (§15 Q7) — values in `permissions-config.ts` are placeholders.
3. Error body format (§15 Q8) — `extractBackendMessage` reads `{ message }` for now.
4. Cookie vs bearer token.
