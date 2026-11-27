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
