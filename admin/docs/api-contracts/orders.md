# API Contract — Orders

> **Status: PROPOSED (Part B).** Types: `src/features/orders/types/order.types.ts` و
> `order-api.types.ts`. لا Services في الكود قبل تأكيد المسارات (ADM-10 / ADM-20).
> Spec: concept.md §4، §5، §7، §8، §9، §10، §16 · IMPLEMENTATION_PLAN §8، §9.

## Model

ثلاثة أبعاد مستقلة: `order_type` (`regular | shipping | event`) × `is_scheduled` × `is_gift`.
لا يوجد نوع طلب `gift` أو `scheduled`. `status` و`payment_status` مستقلان تماماً.

| Field | Type | Source |
|---|---|---|
| `id` | ID | PROVISIONAL |
| `order_number` | string | PROVISIONAL |
| `customer_id` | ID | PROVISIONAL (Contract 5) |
| `customer_name` | string | PROVISIONAL — عمود «العميل» في الجدول الموحد (plan §8.4) |
| `grandma_id` | ID | concept §16 |
| `grandma_name` | string | PROVISIONAL — عمود «الجدة» في الجدول الموحد (plan §8.4) |
| `order_type` | `regular \| shipping \| event` | concept §16 |
| `is_scheduled`, `is_gift` | boolean | concept §16 |
| `status` | OrderStatus (11 قيمة) | concept §10.2 |
| `payment_status` | `unpaid \| paid \| failed \| refunded` | concept §10.3 |
| `delivery_date` | date \| null | concept §16 |
| `delivery_period` | string \| null | concept §16 — **صيغة الفترة معلّقة** (Q12) |
| `prepare_start_date` | date \| null | concept §4 (يحسبه الـ Backend) |
| `payment_deadline` | datetime \| null | concept §16 (من الـ Backend) |
| `reject_reason`, `cancel_reason` | string \| null | concept §16 |
| `can_cancel` | boolean | concept §16 (محسوب) |
| `available_actions` | OrderAction[] (اختياري) | **Q11 مفتوح** |
| `created_at`, `updated_at` | datetime | PROVISIONAL |

**Details** (`OrderDetails`) تضيف: `customer`، `grandma` (اسم، هاتف الإدارة، ساعات الطلب)،
`items` (`product_id`, `product_name`, `quantity`, `grandma_id`)، `delivery_address`،
`shipping`، `event`، `gift`، `payment_url`.

> ⚠️ **الحقول المالية غير معرّفة عمداً:** سعر الوحدة، إجمالي البند، رسوم التوصيل/الشحن على
> الطلب، الإجمالي. تُتفق مع الـ Backend وPart A (Contract 4 — تقارير مستحقات الجدّات) قبل إضافتها.

## List rows for filtered views (ADM-22 — PROVISIONAL)

`OrderListItem = Order & Partial<{ items, shipping, event, gift }>`: العروض المفلترة تحتاج أعمدة خاصة
(نوع المناسبة، بلد الوجهة، المستلم، التغليف…). يُقترح أن يعيدها الـ List Endpoint عند توفرها؛ وإلا تظهر «—».

## Status flows (concept §10.2)

| النوع | المسار |
|---|---|
| regular / scheduled | pending → confirmed → preparing → ready → out_for_delivery → delivered |
| event | pending → awaiting_payment → confirmed → preparing → ready → out_for_delivery → delivered |
| shipping | pending → awaiting_payment → confirmed → preparing → shipped → in_transit → delivered |

`rejected` من `pending` فقط (سبب إلزامي). `cancelled` حسب `can_cancel` والسياسة.
`awaiting_payment → confirmed` يتم من الـ Backend عند نجاح الدفع فقط، وانتهاء المهلة يلغي الطلب
من الـ Backend. الواجهة لا تحاكي الدفع ولا تلغي بنفسها.

## Endpoints (PROPOSED)

| Operation | Method & Path | Request | Response |
|---|---|---|---|
| List | `GET /admin/orders` | `OrdersQuery` (query string) | `PaginatedResponse<Order>` |
| Details | `GET /admin/orders/:id` | — | `OrderDetails` |
| Approve | `POST /admin/orders/:id/approve` | — | `OrderDetails` |
| Reject | `POST /admin/orders/:id/reject` | `{ reason }` | `OrderDetails` |
| Update status | `POST /admin/orders/:id/status` | `{ status }` | `OrderDetails` |
| Ship | `POST /admin/orders/:id/ship` | `{ shipping_company_id, tracking_number }` | `OrderDetails` |
| Cancel | `POST /admin/orders/:id/cancel` | `{ reason? }` | `OrderDetails` |

Code: `src/features/orders/api/orders.endpoints.ts` + `orders.api.ts` (ADM-20/23). شركات الشحن للـ Ship تُقرأ من
`GET /admin/shipping-companies?active=true` (عقد delivery-shipping) عبر `orders-lookups.api.ts`.

Approve: regular/scheduled → `confirmed`؛ shipping/event → `awaiting_payment` (يحددها الـ Backend).
انتقال غير مسموح → `409`. كل Mutation تعيد الطلب المحدّث.

**Frontend (ADM-20):** الإجراءات المعروضة من `available_actions` إن أعادها الـ Backend، وإلا من
`src/features/orders/lib/status-flow.ts` (خطوة واحدة تالية فقط، لا قائمة حالات حرة). لا ينقل الأدمن
`awaiting_payment → confirmed`. الإلغاء يظهر معطّلاً مع توضيح عندما `can_cancel = false`.

### Frontend URL (ADM-10)

`/admin/orders?q=&customer=&type=&status=&payment=&scheduled=&gift=&from=&to=&sort=&dir=&page=&limit=`
يُحوَّل إلى `OrdersQuery` (`customer` → `customer_id`، `type` → `order_type`، `payment` → `payment_status`،
`q` → `search`، `from`/`to` → `date_from`/`date_to`). القيم غير الصالحة تُتجاهل ولا تُرسل.
`date_from`/`date_to` مقترحان على **تاريخ إنشاء الطلب**. فلتر الجدة معلّق (قائمة الجدّات عند A).

### List filters (plan §8.4 — كلها قابلة للجمع)

`search` (رقم الطلب أو العميل)، `customer_id`، `order_type`، `status`، `payment_status`،
`grandma_id`، `date_from`، `date_to`، `is_scheduled`، `is_gift`، + `page`، `limit`،
`sort_by` (`created_at | delivery_date | prepare_start_date`)، `sort_dir`.

### Filtered views (plan §9) — نفس الـ List endpoint

| View | Query |
|---|---|
| Scheduled | `is_scheduled=true&sort_by=prepare_start_date&sort_dir=asc` |
| Events | `order_type=event` |
| Shipping | `order_type=shipping` |
| Gifts | `is_gift=true` |

## Open questions

Q10 (المسارات)، Q11 (`available_actions`)، Q12 (صيغة `delivery_period`)، صيغة `event_type`
(قائمة ثابتة أم نص)، سبب الإلغاء إلزامي أم لا، الحقول المالية (Contract 4).
