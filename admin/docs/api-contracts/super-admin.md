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
| `email` | string | مطلوب (2026-11-28) |
| `role_type` | `admin \| super_admin` | concept §1 |
| `permissions` | string[] | **صلاحيات مخصصة لكل مدير** (2026-11-28) — مفاتيح الكتالوج المؤقت |
| `status` | `active \| disabled` | concept §10.4 |
| `created_at` | datetime | PROVISIONAL |

## Role & Permission — ❌ REMOVED (2026-11-28)

> حُذفت الأدوار بقرار Farah: الصلاحيات تُمنح لكل مدير مباشرة (انظر «Update 2026-11-28» أدناه). الجدولان التاليان للأرشيف فقط.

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

## Update 2026-11-28 — Custom permissions per admin (PROPOSED)

يختار Super Admin صلاحيات كل مدير فردياً؛ لا يُشترط دور. لا توجد أدوار (حُذفت صفحة الأدوار والصلاحيات وEndpoints الأدوار و`/admin/permissions`).

| Operation | Method & Path | Body | Response |
|---|---|---|---|
| Create admin | `POST /admin/admins` | `{ name, email, password, permissions: string[] }` | `Admin` (بلا كلمة مرور) |
| Update admin | `PUT /admin/admins/:id` | `{ name, email }` | `Admin` |
| Update permissions | `PUT /admin/admins/:id/permissions` | `{ permissions: string[] }` | `Admin` |
| Delete admin | `DELETE /admin/admins/:id` | — | `204` |
| ~~Assign role~~ | ~~`PATCH /admin/admins/:id/role`~~ | — | أُلغي لصالح الصلاحيات المخصصة |

**Permission catalog (PROVISIONAL, `section.action`):** `src/app/config/permissions-config.ts` —
dashboard.view · orders.{view, view_details, approve, reject, update_status, cancel} · events.view ·
delivery.{view, manage} · shipping.{view, manage} · admins.{view, create, edit, delete, manage_permissions} ·
Part A: {grandmas, products, categories, subscriptions, boxes, customers, reports}.view.
عند وصول المفاتيح الرسمية تُغيَّر القيم في هذا الملف فقط.

**Rules:** Super Admin وصول كامل. لا يعدّل المدير صلاحياته ولا يوقف/يحذف نفسه، ولا يمنح صلاحية لا يملكها (يجب أن يفرضها الـ Backend).
**Password (PROVISIONAL, Q5):** 8+ أحرف تحتوي حرفاً ورقماً؛ لا تُعاد كلمة المرور في أي رد.
