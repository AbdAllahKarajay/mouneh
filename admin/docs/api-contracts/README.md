# API Contracts — Dashboard Part B

> ⚠️ **مُستبدَلة (2026-11-29):** المرجع الآن `docs/api/swagger.yaml` (فهرس: `docs/api/ENDPOINTS.md`). هذه الملفات أرشيف للاقتراحات القديمة ولا تُستخدم في الكود.

> مرجع العقود بين لوحة الإدارة (Part B) والـ Backend، ونقاط التقاطع مع Part A.
> **كل العقود هنا PROPOSED** حتى يؤكدها الـ Backend. لا Mock Data ولا Fake Responses:
> الواجهة تستدعي الـ Backend الحقيقي فقط عند ضبط `VITE_API_BASE_URL`.

| الملف | النطاق | Types في الكود |
|---|---|---|
| [auth.md](auth.md) | دخول الأدمن، الجلسة، الخروج | `src/shared/types/auth.ts` |
| [orders.md](orders.md) | الطلبات، التفاصيل، الإجراءات، العروض المفلترة | `src/features/orders/types/` |
| [delivery-shipping.md](delivery-shipping.md) | مناطق التوصيل، بلدان وشركات الشحن | `src/features/delivery-shipping/types/` |
| [super-admin.md](super-admin.md) | المدراء وصلاحياتهم المخصصة، إعدادات النظام والدفع، العمولة، سجل النشاطات | `src/features/super-admin/*/` |
| [dashboard.md](dashboard.md) | ملخص الصفحة الرئيسية (Contract 7) | `src/features/dashboard-home/types/` |

## Conventions (PROPOSED)

| البند | المقترح | الحالة |
|---|---|---|
| Base URL | `VITE_API_BASE_URL`، وكل مسارات اللوحة تحت `/admin/...` | مقترح |
| Naming | حقول `snake_case` كما في concept.md §16 | متفق (concept) |
| IDs | `string` في الواجهة (يقبل رقمي وUUID) | مقترح |
| Dates | `YYYY-MM-DD` للتواريخ، ISO-8601 مع المنطقة الزمنية للأوقات | مقترح |
| Money | تُعرض كما يرسلها الـ Backend؛ لا حساب في الواجهة. الصيغة (رقم/نص عشري) معلّقة | **مفتوح** |
| Auth | Cookie httpOnly + `withCredentials` (انظر auth.md) | مقترح |

## Pagination (§15 Q9 — PROVISIONAL `page/limit`)

Request: `?page=1&limit=20` (`page` يبدأ من 1) + `sort_by` و`sort_dir=asc|desc` عند الحاجة.

Response:

```json
{ "items": [ ... ], "meta": { "page": 1, "limit": 20, "total": 135 } }
```

Types: `src/shared/types/pagination.ts`. يتوافق مع `DataTable` (`page`, `pageSize`, `total`).

## Errors (§15 Q8 — PROPOSED)

| Status | المعنى في الواجهة (`ApiError.kind`) |
|---|---|
| 400 / 422 | `validation` — يُفضَّل `{ "message": "...", "errors": { "field": ["..."] } }` |
| 401 | `unauthorized` — تنتهي الجلسة ويُحوَّل للدخول |
| 403 | `forbidden` — Access Denied |
| 404 | `not_found` |
| 409 | `conflict` — مثلاً انتقال حالة لم يعد مسموحاً |
| 5xx | `server` |
| بلا رد | `network` / `timeout` |

Types: `src/shared/types/api-response.ts` · التطبيع: `src/shared/lib/api/api-error.ts`
(نقطة واحدة لتكييف شكل رسالة الخطأ: `extractBackendMessage`).

## Contracts with Part A

| Contract | الحالة |
|---|---|
| 3 — `useAuth()` | جاهز في `src/shared/hooks/useAuth.ts` (`user`, `isLoggedIn`, `requireLogin()`, `logout()`) |
| 4 — Order Type | `src/features/orders/types/order.types.ts` — **الحقول المالية غير معرّفة** حتى الاتفاق مع A والـ Backend؛ يجب إبلاغ A قبل أي تغيير |
| 5 — `/admin/orders?customer=ID` | `OrdersQuery.customer_id` معرّف؛ قراءة الـ Query في ADM-10 |
| 6 — Commission | لم يُعرَّف بعد (ADM-35) |
| 7 — Dashboard Summary | لم يُعرَّف بعد (ADM-30) |
| 8 — Sidebar | جاهز: `src/app/config/sidebar-config.ts` (عناصر A بـ `owner: "A"` ومسارات مقترحة) |
