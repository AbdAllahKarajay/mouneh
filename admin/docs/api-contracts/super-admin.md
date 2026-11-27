# API Contract — Super Admin (Admins, Roles & Permissions)

> **Status: PROPOSED (Part B).** Types: `src/features/super-admin/admins/types/admin.types.ts`
> و`src/features/super-admin/roles-permissions/types/role.types.ts`.
> Spec: concept.md §10.4، §12 · IMPLEMENTATION_PLAN §6.3، §12.
> System settings، payment settings، commission، activity log تُعرَّف في مهامها
> (ADM-33 → ADM-36).

## Admin

| Field | Type | Source |
|---|---|---|
| `id` | ID | — |
| `name` | string | — |
| `email` | string (optional) | **Q5 مفتوح** |
| `role_type` | `admin \| super_admin` | concept §1 |
| `role_id`, `role_name` | ID \| null | — |
| `status` | `active \| disabled` | concept §10.4 |
| `created_at` | datetime | PROVISIONAL |

## Role & Permission

| Entity | Fields |
|---|---|
| Permission (catalog من الـ Backend) | `key`، `label` (عربي)، `module` |
| Role | `id`، `name`، `description?`، `permissions: string[]`، `admins_count?` |

**مفاتيح الصلاحيات ملك الـ Backend (Q7).** الواجهة تعرض الـ Catalog كما يصل، و
`src/app/config/permissions-config.ts` يحمل فقط المفاتيح التي تفحصها الواجهة (مؤقتة).

## Endpoints (PROPOSED)

| Operation | Method & Path | Request | Response |
|---|---|---|---|
| List admins | `GET /admin/admins` | `page`, `limit`, `search?`, `status?`, `role_id?` | `PaginatedResponse<Admin>` |
| Admin details | `GET /admin/admins/:id` | — | `Admin` |
| Create admin | `POST /admin/admins` | `CreateAdminRequest` | `Admin` |
| Update admin | `PUT /admin/admins/:id` | `UpdateAdminRequest` | `Admin` |
| Activate / deactivate | `PATCH /admin/admins/:id/status` | `{ status }` | `Admin` |
| Assign role | `PATCH /admin/admins/:id/role` | `{ role_id }` | `Admin` |
| Permissions catalog | `GET /admin/permissions` | — | `Permission[]` |
| List roles | `GET /admin/roles` | — | `Role[]` |
| Role details | `GET /admin/roles/:id` | — | `Role` |
| Create / update role | `POST /admin/roles` · `PUT /admin/roles/:id` | `RoleInput` | `Role` |

## Rules (plan §6.3، §12.2)

- Super Admin وصول كامل؛ Admin يرى المسموح فقط.
- لا يستطيع Admin منح نفسه صلاحيات أعلى — يتحقق الـ Backend.
- إخفاء العنصر في الواجهة ليس حماية؛ الـ Backend يتحقق من كل عملية.

## Open questions

Q5 (حقول Admin النهائية وطريقة كلمة المرور الأولى: دعوة أم تعيين)، Q6 (حقول Role)،
Q7 (مفاتيح الصلاحيات)، هل يمكن حذف دور مستخدم.

## Settings, Commission & Activity Log (Stage 3 — PROPOSED)

| Operation | Method & Path | Body / Query | Response |
|---|---|---|---|
| System settings | `GET` / `PUT /admin/settings/system` | `{ platform_name, language, currency }` | same |
| Payment settings | `GET /admin/settings/payment` | — | `{ methods: [{ key, label, enabled }], deadlines: { shipping_hours, event_hours, subscription_hours } }` |
| Enable / disable method | `PATCH /admin/settings/payment/methods/:key` | `{ enabled }` | method |
| Payment deadlines | `PUT /admin/settings/payment/deadlines` | `{ shipping_hours, event_hours, subscription_hours }` | deadlines |
| Commission | `GET` / `PUT /admin/commission` | `{ rate }` (percent) | `{ rate, updated_at, updated_by_name }` |
| Activity log | `GET /admin/activity-log` | `page, limit, search?, date_from?, date_to?` | `PaginatedResponse<{ id, actor_id, actor_name, action, module, target, details, created_at }>` |

Code: `src/features/super-admin/{system-settings/system-settings.ts, payment-settings/payment-settings.ts, commission/commission.ts, activity-log/activity-log.ts}` + `admins/api/admins.api.ts`, `roles-permissions/api/roles.api.ts`.

**Validation (PROVISIONAL):** currency = ISO 4217 (3 letters); deadlines = whole hours 1–720 (Q18);
commission = 0–100 with ≤ 2 decimals (Q17). **Secrets** of the payment provider are never returned.
**Languages** shown in the UI (`ar`, `en`) are provisional until the Backend lists supported languages.
**Self-protection:** the UI hides role change / deactivation for the signed-in admin; the Backend must enforce it.
