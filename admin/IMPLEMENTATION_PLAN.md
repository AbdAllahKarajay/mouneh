# IMPLEMENTATION_PLAN.md
# مونة الجدّات — Part B · Dashboard

> المرجع التنفيذي لعمل Part B داخل `admin/`. آخر مواءمة: **2026-11-30** مع `docs/concept.md` (النسخة الجديدة) وتقسيم العمل (2026-11-28) و`docs/api/swagger.yaml` (OpenAPI 3.0.3، **v3.3.4**) وردّي الباك (`docs/api/BACKEND_ANSWERS.md`، `BACKEND_ANSWERS_R2.md`).
>
> **أولوية المصادر عند التعارض:** `concept.md` (§35 القرارات النهائية) > تقسيم العمل (الملكية والنطاق) > Swagger (شكل الـ API وأسماء الحقول والـ Endpoints) > هذه الخطة.
> **أي تعارض لا يُحل ذاتياً:** يُكتب في §12 (الأسئلة المفتوحة) ويُرفع لـ Farah.
> السجل التفصيلي للمهام المنجزة: `docs/PROGRESS.md`.

---

# 0. طريقة العمل

1. اقرأ `CLAUDE.md` ثم هذه الخطة. من `concept.md` اقرأ الأقسام المرتبطة بالمهمة فقط.
2. **الـ Swagger:** لا تقرأه كاملاً. ابدأ بـ `docs/api/ENDPOINTS.md` (مولَّد) ثم اقرأ الـ path أو الـ schema المطلوب فقط بـ `sed -n 'L,+60p' docs/api/swagger.yaml` (رقم السطر `L` في الفهرس). لا تعدّل `swagger.yaml`. عند تغيّره: `python -I docs/api/gen-endpoints-index.py`.
3. لا تخمّن Endpoint أو حقلاً غير موجود في الـ Swagger. الناقص يُسجَّل في §12.
4. مهمة واحدة في كل مرة: خطة 3–6 أسطر (الهدف، الملفات، العقود/Endpoints، طريقة التحقق) ثم انتظار «تمام». لا انتقال تلقائي للمهمة التالية.
5. بعد كل مهمة: `docs/PROGRESS.md` ← حالة المهمة هنا ← `CLAUDE.md` (فقط إن تغيّر سياق دائم) ← أوامر `git add`/`git commit` جاهزة لـ Farah (لا تنفّذ commit).
6. لا تدّعِ نجاح اختبار لم يُشغَّل.

---

# 1. السياق

- «مونة الجدّات» متجر موحد لعدة جدّات: منتجات ومونة وصناديق واشتراكات وهدايا ومناسبات وطلبات مجدولة وشحن خارجي.
- لوحة إدارة واحدة لدورين فقط: `admin` و`super_admin` (`UserRole` في الـ Swagger). الفرق في Sidebar/Routes/Permissions/Actions.
- Super Admin يملك كل الصلاحيات (`permissions` فارغة له في `AdminUser`). Admin يملك ما يمنحه Super Admin فقط، ولا ينشئ مدراء ولا يغيّر صلاحيات.
- الجدّات بلا حسابات؛ الإدارة تبلغهن يدوياً عبر ملخص الطلب (نسخ/طباعة).
- **عربي فقط (RTL)** بلا مبدّل لغات. كل الجداول والقوائم **بترقيم صفحات** (`page`, `limit`, `total`).
- الإعدادات (المناطق، البلدان، الرسوم، فترات التسليم، طرق الدفع، مهلة دفع الاشتراك، العمولة) تثبت قبل الإطلاق **بلا صفحات** في الداشبورد.

---

# 2. الملكية والنطاق

## 2.1 Part B (أنا) — 47 نقطة، منها الداشبورد 27

| البند | النقاط | النطاق |
|---|---|---|
| Foundation | 4 | Layout، Sidebar config، Routing، Permissions، المكونات المشتركة، api-client، Auth |
| الصفحة الرئيسية | 3 | `GET /admin/dashboard` بثلاث كتل حسب الصلاحية |
| الطلبات | 5 | جدول موحد + تفاصيل + قبول/رفض + تحديث الحالة + إلغاء + ملخص الجدة (نسخ/طباعة) |
| العروض المفلترة | 2 | مجدول، مناسبة، شحن، هدية = **فلاتر على الجدول الموحد** (لا صفحات مستقلة) |
| التوصيل والشحن | 1 | لا صفحة إعدادات. شركة الشحن ورقم التتبع وملاحظة التوصيل داخل تفاصيل الطلب |
| Super Admin | 5 | إدارة المدراء + مصفوفة الصلاحيات (26 مفتاحاً) + سجل النشاطات |
| العملاء (منقول من A) | 2 | قائمة + ملف عميل (بيانات، عناوين، طلبات، اشتراكات) |
| التصنيفات والمواسم (منقول من A) | 2 | CRUD بسيط، شاشة فرعية صغيرة (ليست قسماً في الـ Sidebar) |
| الصناديق + التغليف + الرسائل الصوتية + QR (منقول من A) | 3 | نموذج الصندوق، خيارات التغليف، رسائل الجدة الصوتية وربطها بصندوق عبر QR |

خارج الداشبورد (ملكيتي لكن في الموقع `web/`، **خارج نطاق هذا المجلد**): Auth العميل، Cart، Checkout، طلباتي. Checkout هو مكان الدفع الوحيد («ادفع الآن» محذوف من الطلبات).

## 2.2 Part A

Products، Grandmas، Subscriptions، Reports، Reviews، Static pages. لا تعديل ولا نسخ لملفاتها.

## 2.3 محذوف من نطاقي (لا شاشات له)

إعدادات النظام، إعدادات الدفع، العمولة، صفحة «الأدوار والصلاحيات»، إعدادات التوصيل والشحن (مناطق/بلدان/شركات)، صفحات مستقلة للمجدول/المناسبات/الشحن/الهدايا، «ادفع الآن»، مهلة دفع الطلبات.
Endpoints موجودة في الـ Swagger وخارج نطاقي: `GET /super-admin/settings/system`، `GET /super-admin/payment-methods`، `/admin/reports/*` (A)، `/admin/subscription*` (A — أستهلك فقط `?customer_id=` في ملف العميل)، `/admin/grandmas*` (A — أستهلك القائمة لفلتر الجدة).

---

# 3. المبادئ المعمارية

- `Page → Feature Hook → Feature API Service → api-client → Backend`. لا fetch/axios في المكونات، ولا URLs في الصفحات. **المكونات لا تعرف شكل الـ Response الخام** (الـ Service يحوّل إلى نماذج الـ Feature).
- ممنوع الاستيراد بين Features؛ المشترك في `shared/`.
- Backend مصدر الحقيقة: الصلاحيات، الحالات، الانتقالات، الأسعار، الرسوم، `can_cancel`، `cancel_deadline`، `availability`، حالة الموسم. الواجهة تعرض ولا تحسب.
- `status` منفصل عن `payment_status`. `order_type` = `regular | shipping | event` فقط؛ `is_scheduled` و`is_gift` علامتان.
- الصلاحيات على 3 طبقات (Sidebar، Route Guard، Actions) بنفس ثوابت `PERMISSIONS` (§7).
- Header Comment إنجليزي لكل Component/Hook/Page/Service (§13). نصوص UI عربية في `labels.ts` لكل Feature.
- **Types الـ API مولّدة** من الـ Swagger (`openapi-typescript`، موافقة Farah 2026-11-29) إلى `src/shared/types/api/` — الملف المولَّد لا يُعدَّل يدوياً، ويُعاد توليده بسكربت في `package.json`.

## 3.1 بيانات المعاينة

**قرار Farah (2026-11-30): لا MSW.** بيانات تجريبية للعرض فقط في `src/preview/` (dev فقط، `VITE_PREVIEW_DATA=true`) بشكل الـ Swagger الخام، تمر بنفس الـ mapping. كل Feature فيها سطر تبديل واحد (`transport = PREVIEW ? preview : http`) — القائمة الكاملة وخطوات الإزالة في `src/preview/README.md`. + `dev-preview-session.ts` لجلسة المعاينة.

---

# 4. التقنيات

React 19، TypeScript 6، Vite 8 (port 5174)، Tailwind v4، shadcn/ui 4 (`radix-vega`, RTL)، React Router 7 (Data Router)، TanStack Table 9، Zod 4، axios، Cairo Variable.
**معتمدة جديداً:** `openapi-typescript` (devDependency) — 2026-11-29.
**غير معتمدة:** TanStack Query، React Hook Form، date-fns، react-day-picker، MSW، مكتبة QR (س14). لا مكتبة دون موافقة. لا تعديل لإعدادات TS/ESLint/Vite دون موافقة.
الهوية والـ RTL: كما في `CLAUDE.md` (tokens فقط، خصائص منطقية فقط).

---

# 5. البنية

```text
src/
  app/            layouts, router (paths, part-a-routes, part-b-routes, guards), providers, config (sidebar, permissions)
  shared/
    components/   data-table, status-badge, confirm-dialog, form-fields, form-dialog, loading/error/empty-state, permission-picker
    hooks/        useAuth, usePermission, useApiQuery
    lib/api/      api-client (Bearer + refresh), api-error (ErrorResponse), pagination (PageMeta)
    order-display/  تسميات وشارات حالات/أنواع الطلب (يستهلكها أي Feature)
    types/api/    مولَّد من swagger.yaml — لا يُعدَّل يدوياً
  features/        (Part B)
    auth/         دخول الأدمن، الجلسة
    orders/       الجدول الموحد + الفلاتر + التفاصيل + الإجراءات + ملخص الجدة + الشحنة
    customers/    القائمة + ملف العميل
    dashboard-home/  الرئيسية (endpoint خاص بها `GET /admin/dashboard`، تعرض الطلبات عبر shared/order-display)
    admins/       المدراء + الصلاحيات + activity-log/ (كلها Super Admin وتشترك بأسماء المدراء)
    taxonomy/     التصنيفات والمواسم
    boxes/        الصناديق + الرسائل الصوتية/QR (+ خيارات التغليف عند وجود endpoint)
```

- **لا `cart` في الداشبورد** (قرار 2026-11-30): السلة للعميل في الموقع وتُحفظ في LocalStorage (concept §5)، والداشبورد لا ينشئ طلبات.
- **الرئيسية** Feature مستقلة (`dashboard-home`) لأنها تقرأ endpoint خاصاً وتجمع كتلاً من عدة أقسام، و**السجل** داخل `admins/` لأنه Super Admin ويعرض أسماء المدراء (قرار 2026-11-30).

---

# 6. مرجع الدومين (من الـ Swagger)

> القيم التقنية lowercase كما في الـ Swagger؛ العرض بالعربية من `labels.ts`. الـ IDs نصوص (`Id: string`). المال `Money` (رقم بمنزلتين). القوائم `{ data, meta: { page, limit, total, total_pages } }`. الأخطاء `ErrorResponse { error: { code, message, details[]?, request_id? } }`: `422` تفاصيل الحقول (`details[].field`)، `409` تعارض قواعد/انتقال غير صالح.

## 6.1 الطلب

| البعد | القيم |
|---|---|
| `status` (OrderStatus) | `pending` · `confirmed` · `preparing` · `ready` · `out_for_delivery` · `delivered` · `cancelled` |
| `payment_status` | `unpaid` · `paid` · `refunded` |
| `order_type` | `regular` · `shipping` · `event` |
| أعلام | `is_scheduled`، `is_gift` |
| طريقة الدفع | `payment_method` (`PaymentMethodType`: `cash_on_delivery` · `electronic`) |

لا حالات `awaiting_payment` / `rejected` / `shipped` / `in_transit`، ولا `failed` للدفع، ولا `payment_deadline` للطلب، ولا `available_actions`.

**AdminOrderSummary (صف الجدول):** `id`، `order_type`، `is_scheduled`، `is_gift`، `status`، `payment_status`، `total_amount`، `grandma {id,name}`، `customer` (User)، `delivery_date` (معناه حسب النوع — س9)، `created_at`، `updated_at`.

**AdminOrder (التفاصيل) يضيف:** `items[] {id, product_id, product_name, quantity, unit_price}`، `payment_method`، `address` (AdminAddress)، `delivery_period {name,start_time,end_time}`، `prepare_start_date`، `subtotal`، `fee_amount`، `customer_notes`، `delivery_responsible_note`، `cancel_reason` (للرفض والإلغاء — لا `reject_reason` منذ v3.3.0، ADR-028)، `can_cancel`، `cancel_deadline`، `shipping` (`shipping_country`، `recipient_*`، `preferred_send_date`، `shipping_notes`، `tracking_number`، `shipping_company_name`)، `event` (`event_type`، `event_date`، `event_time`، `guests_count`، `delivery_zone`، `event_address`، `contact_phone`، `special_notes`)، `gift` (`recipient_*`، `wrapping_type` نص حر، `card_message`، `sender_name`، `hide_sender`)، `timeline[]` (OrderStatusHistory)، `payment_transactions[]`، `refunds[]`، `grandma_contact {admin_phone}` (ساعات الجدة ملغاة — B14)، `review`.

## 6.2 Endpoints الطلبات وإجراءاتها

| الإجراء | Endpoint | الصلاحية | الشرط (من الـ Swagger) |
|---|---|---|---|
| الجدول | `GET /admin/orders` | `orders.view` | فلاتر: `status`, `payment_status`, `order_type`, `grandma_id`, `customer_id`, `is_scheduled`, `is_gift`, `date_from/date_to` (على `created_at`), `sort` (`created_at_desc/asc`, `delivery_date`, `prepare_start_date`), `page`, `limit`. **لا بحث نصي** (س5) |
| التفاصيل | `GET /admin/orders/{id}` | `orders.view` | — |
| قبول | `POST …/approve` | `orders.accept_reject` | `pending` نقدي فقط؛ الإلكتروني يتأكد تلقائياً عند الدفع (B7) |
| رفض | `POST …/reject` `{reason}` إلزامي | `orders.accept_reject` | من `pending` → `cancelled` + `cancel_reason` (ADR-028) |
| تقدّم الحالة | `POST …/status` `{status, note?}` | `orders.update_status` | `confirmed→preparing→ready→out_for_delivery→delivered` |
| إلغاء | `POST …/cancel` `{reason}` إلزامي | `orders.cancel` | `pending` أو `confirmed` فقط (س3) |
| الشحنة | `PUT …/shipment` `{tracking_number, shipping_company_name?}` | `orders.manage_payment_shipping` | طلبات الشحن فقط |
| استلام النقد / ملاحظة التوصيل | `PATCH /admin/orders/{id}` `{payment_status:'paid'}` أو `{delivery_responsible_note}` | `orders.manage_payment_shipping` | `paid` للنقدي فقط، ويؤكد الطلب تلقائياً إن كان `pending` (س1) |
| استرداد | `POST …/refunds` `{amount, reason}` | `orders.manage_payment_shipping` | جزئي أو كامل، المجموع ≤ المدفوع (س2) |

ظهور الأزرار يُشتق في `features/orders/lib/status-flow.ts` من `status`/`payment_status`/`order_type`/`payment_method` وفق الجدول أعلاه، والـ Backend يحسم بـ `409`.

## 6.3 الرئيسية — `GET /admin/dashboard`

`stats` (`pending_orders`, `preparing_orders`, `upcoming_deliveries`, `active_subscriptions`, `unavailable_products`) ← `dashboard.view_stats`.
`needs_attention` (`pending_review`, `delivering_today`, `preparation_starting_soon` — 7 أيام) ← `dashboard.view_attention_orders`.
`latest_orders` (≤10) — `upcoming_deliveries` (≤20، 7 أيام، `kind: order | subscription_delivery`) ← `dashboard.view_upcoming_deliveries`.
البطاقة/العنصر يفتح القسم المرتبط بفلتر فقط إن ملك المدير صلاحية عرضه.

## 6.4 العملاء

`GET /admin/customers?q=&page=&limit=` → `UserPage` (`User`: `id`, `role`, `first_name`, `last_name`, `phone`, `status` active/disabled, `created_at`). **لا عدد طلبات/اشتراكات** (س8).
`GET /admin/customers/{id}` → `CustomerDetail` = User + `addresses[]` (AdminAddress). كلاهما `customers.view`.
السجل: `GET /admin/orders?customer_id=` (`orders.view`) و`GET /admin/subscriptions?customer_id=` (`subscriptions.view`، ملك A). الروابط: `/admin/orders?customer=ID` و`/admin/subscriptions?customer=ID`.

## 6.5 التصنيفات والمواسم

`GET/POST /admin/categories`، `PUT /admin/categories/{id}` — `Category {id, name, status: active|hidden}`.
`GET/POST /admin/seasons`، `PUT /admin/seasons/{id}` — `Season {id, name, start_date, end_date, status: upcoming|active|ended (محسوبة، للقراءة)}`.
القراءة: `products.view | products.create_edit`، الكتابة: `products.create_edit`. **لا DELETE، والقوائم مصفوفات بلا ترقيم** (س10). الربط بالمنتج/الخطة عبر `season_id` في نماذجها.

## 6.6 الصناديق والرسائل الصوتية والتغليف

- الصندوق = منتج بحقل `box`: `POST /admin/products` و`PUT /admin/products/{id}` (`products.create_edit`)، القائمة `GET /admin/products?is_box=true` (`products.view`). صور: `POST/DELETE /admin/products/{id}/images`؛ الملف يُرفع أولاً بـ `POST /admin/uploads/images` (S3، JPEG/PNG/WebP ≤ 5 MiB) ويُعيد رابطاً ثابتاً (v3.1.0).
- `ProductInput` المشترك مع A: `grandma_id`, `category_id`, `season_id?`, `name`, `description?`, `price`, `sale_unit`, `storage_method?`, `status` (draft/active/hidden), `fulfillment_type` (ready/made_to_order), `lead_time_days?`, `stock?`, `allow_scheduling`, `channels {regular, shipping, event}` (`shipping` = أهلية الشحن)، `box {voice_message_id?, items[] {product_id? | item_name?, quantity}}`.
- قواعد الـ Backend: `made_to_order` ⇒ `lead_time_days>0` و`allow_scheduling=true` و`stock=null`؛ `ready` ⇒ `stock` إلزامي؛ شحن الصندوق مرفوض إن كان أي محتوى غير قابل للشحن؛ `voice_message_id` من نفس الجدة.
- الرسائل الصوتية (تسجيل أو أكثر لكل جدة): `GET/POST /admin/grandmas/{grandmaId}/voice-messages`، `PUT /admin/voice-messages/{id}` — `{id, grandma_id, audio_url (يُرفع بـ `POST /admin/uploads/audio`، MP3/M4A ≤ 20 MiB), title?, status: active|inactive}`. الصلاحيات `grandmas.view` / `grandmas.create_edit`. **لا QR في الداشبورد** (قرار Farah 2026-12-01): لا ربط رسالة بصندوق ولا تنزيل رمز؛ `voice_message_id` في الصندوق يُرسل كما وصل.
- **خيارات التغليف (PackagingOption): لا Endpoint ولا Schema** — `wrapping_type` نص حر (M-10) (س16).

## 6.7 Super Admin (`x-required-role: super_admin`، بلا مفتاح صلاحية)

| | Endpoint |
|---|---|
| المدراء | `GET /super-admin/admins?status=` (AdminUserPage)، `POST` (`first_name`, `last_name`, `phone`, `password`, `permission_ids[]`)، `GET /{id}`، `PATCH /{id}` (بيانات أو `status: disabled/active`؛ لا حذف) |
| الصلاحيات | `GET /super-admin/permissions` (`Permission {id, key}`)، `PUT /super-admin/admins/{id}/permissions` (`{permission_ids[]}` استبدال كامل) |
| السجل | `GET /super-admin/activity-logs?user_id=&entity_type=&date_from=&date_to=&page=&limit=` → `ActivityLog {id, user_id, action, entity_type?, entity_id?, occurred_at}` (س21) |

## 6.8 Auth

`POST /auth/login {phone, password}` → `AuthResponse {access_token (JWT 15 د), refresh_token (30 يوم، يتدوّر), token_type: Bearer, user: User}`.
`POST /auth/refresh {refresh_token}` → AuthResponse جديد. `POST /auth/logout {refresh_token}` → 204. `GET /me` → User.
الحساب `disabled` يُرفض (403). كل المعالجة داخل `api-client` فقط (إرفاق Bearer، تحديث عند 401 مرة واحدة، تسجيل خروج عند فشل التحديث). الصلاحيات من `GET /me` (`MyProfile.permissions`)، وتُقرأ عند الدخول وبعد كل 403 (v3.1.0، ADR-026).

---

# 7. الصلاحيات — المفاتيح الـ 26 (من `Permission.key` في الـ Swagger)

| القسم | المفاتيح |
|---|---|
| 1. الرئيسية | `dashboard.view_stats` · `dashboard.view_attention_orders` · `dashboard.view_upcoming_deliveries` |
| 2. الطلبات | `orders.view` · `orders.accept_reject` · `orders.update_status` · `orders.cancel` · `orders.manage_payment_shipping` |
| 3. المنتجات | `products.view` · `products.create_edit` · `products.manage_price_stock` · `products.manage_availability_publish` |
| 4. الجدّات | `grandmas.view` · `grandmas.create_edit` · `grandmas.change_status` · `grandmas.set_of_month` |
| 5. الاشتراكات | `subscriptions.view` · `subscriptions.manage_plans` · `subscriptions.view_deliveries` · `subscriptions.update_delivery_status` |
| 6. العملاء | `customers.view` · `customers.view_addresses` · `customers.view_orders_subscriptions` |
| 7. التقارير | `reports.orders_sales` · `reports.subscriptions` · `reports.grandma_dues` |

- مطابقة لجدول concept §12 حرفياً. تُحذف المفاتيح المؤقتة القديمة كلها (بما فيها `admins.*`): إدارة المدراء والسجل لـ `super_admin` فقط.
- مفاتيح في الـ enum **لا يستخدمها أي Endpoint**: `products.manage_price_stock`، `products.manage_availability_publish`، `grandmas.change_status`، `customers.view_addresses`، `customers.view_orders_subscriptions` (س8، س22).
- قاعدة concept: صلاحية التعديل تتطلب العرض في قسمها، وتُمنح صلاحية العرض تلقائياً عند منح التعديل في شاشة Super Admin.
- العملاء: قسم العناوين يظهر بـ `customers.view_addresses`، وقسم الطلبات/الاشتراكات بـ `customers.view_orders_subscriptions` (قرار التقسيم) — لكن الـ API لا يفرضهما (س8).

---

# 8. الـ Sidebar (concept §13)

يظهر القسم إن ملك المدير صلاحية واحدة على الأقل ضمنه.

| # | القسم | المالك | `requiredPermission` |
|---|---|---|---|
| 1 | الرئيسية | B | أيٌّ من `dashboard.*` الثلاثة |
| 2 | الطلبات | B | `orders.view` |
| 3 | المنتجات | A | `products.view` |
| 4 | الجدّات | A | `grandmas.view` |
| 5 | الاشتراكات | A | `subscriptions.view` \| `subscriptions.view_deliveries` |
| 6 | العملاء | B | `customers.view` |
| 7 | التقارير | A | أيٌّ من `reports.*` |
| 8 | إدارة المدراء | B | `super_admin` فقط |
| 9 | سجل النشاطات | B | `super_admin` فقط |

لا أقسام للشحن، المناسبات، الهدايا، الإعدادات، الدفع، العمولة.
**عناصر فرعية تحت «المنتجات» (قرار 2026-11-30، س12):** «الصناديق والرسائل الصوتية» `/admin/products/boxes` و«التصنيفات والمواسم» `/admin/products/categories-seasons` — ملك B، كل منها بحارس `products.view | products.create_edit`. «المنتجات» نفسها ملك A. القسم يظهر إذا سُمح به أو بأحد عناصره الفرعية.

---

# 9. العقود مع Part A

| # | العقد | المالك → المستهلك | الحالة |
|---|---|---|---|
| C1 | Layout + المكونات المشتركة (`shared/components`) | B → A | قائم |
| C2 | `useAuth` / `usePermission` + `api-client` + Types المولّدة | B → A | يُحدَّث لـ Bearer/Refresh و26 مفتاحاً |
| C3 | Sidebar + تسجيل المسارات (`part-a-routes.tsx` ملك A) | B ↔ A | يُحدَّث لقائمة §8 |
| C4 | عرض الطلبات المشترك (`shared/order-display`) بقيم الـ Swagger | B → A | يُحدَّث |
| C5 (تقسيم #7، معكوس) | العملاء: `/admin/orders?customer=ID` (B) و`/admin/subscriptions?customer=ID` (A يدعم القراءة والفلتر) | B → A | جديد |
| C6 (تقسيم #10) | Types وhandlers لـ Category وSeason وBox وVoiceMessage تكتبها A، وB تبني صفحات الإدارة | A → B | Types الآن مولّدة من الـ Swagger (س23) |
| C7 | PackagingOption | B (Checkout) | محجوب: لا Endpoint (س16) |
| C8 | مكوّن حقول المنتج المشتركة في `/shared` (PR صغير من A)؛ إن تأخر أبني نموذج الصندوق لحالي ثم ندمج | A → B | بانتظار A |

**أُلغيت:** عقد Order mock لتقارير A (تقسيم #9) — التقارير تأتي جاهزة من `/admin/reports/*` وتحتسب `delivered` فقط في الـ Backend؛ عقد العمولة (القديم #10) — لا صفحة عمولة، والنسبة داخل تقرير المستحقات؛ عقد إحصائيات الرئيسية (القديم #11) — `GET /admin/dashboard` يعيد كل شيء.

---

# 10. المهام

## 10.0 منجز سابقاً (قبل الـ Swagger) — يُراجَع في مهام المواءمة

ADM-00 → ADM-06 (Foundation، Auth، Types، Router)، ADM-10/11 (الجدول والتفاصيل)، ADM-20/21/22/23 (الإجراءات، ملخص الجدة، العروض، التتبع)، ADM-30 (الرئيسية)، ADM-31 (المدراء)، ADM-36 (السجل). التفاصيل في `docs/PROGRESS.md`. قائمة المطابق/الناقص/المحذوف تُعدّ في المرحلة 2 من البرومبت (قبل أي تعديل).

## Stage S — المواءمة مع الـ Swagger

### ADM-40 — توليد Types الـ API
- [x] **Completed — 2026-11-29** (`docs/PROGRESS.md`). `openapi-typescript@7.13.0` (dev، مع `overrides` لـ TS 6) + سكربت `gen:api-types` يولّد `src/shared/types/api/schema.d.ts` من `docs/api/swagger.yaml`، والاستيراد عبر `src/shared/types/api/index.ts`. الملف المولَّد لا يُعدَّل يدوياً.
- **DoD:** التوليد يعمل، Type Check ✅.

### ADM-41 — api-client
- [x] **Completed — 2026-11-29.** Bearer + refresh واحد متزامن مع إعادة الطلب + `startSession`/`endSession` في `api-client.ts`، والتوكنات في `token-store.ts` (access بالذاكرة، refresh في `localStorage` — قرار س19). `ApiError` يقرأ `ErrorResponse` (`code`، `fieldErrors` من 422، `requestId`). القوائم `PaginatedResponse<T> = {data, meta: PageMeta}`. حُذف `api-response.ts`.
- **DoD:** الـ Services لا تعرف التوكن؛ Type Check/Lint/Build ✅.

### ADM-42 — طبقة المعاينة/الـ Mock
- [x] **محسومة — 2026-11-30 (قرار Farah: لا MSW).** يبقى `src/preview/` ببيانات بشكل الـ Swagger وسطر تبديل واحد لكل Feature (§3.1). الأصل: MSW handlers بشكل الـ Swagger + مفتاح env (mock / backend حقيقي).

### ADM-43 — Auth
- [x] **Completed — 2026-11-29.** دخول بـ `phone` + `password` عبر `POST /auth/login` (حسب الـ Swagger؛ س18 للتأكيد)، استعادة الجلسة بالـ refresh token، خروج بـ `POST /auth/logout`. حساب `customer` يُرفض. **الصلاحيات فارغة للـ `admin` حتى حل س17** (Super Admin وصول كامل).

### ADM-44 — كتالوج الصلاحيات والـ Sidebar
- [x] **Completed — 2026-11-29.** 26 مفتاحاً و7 أقسام (`permissions-config.ts`، مربوطة بـ enum الـ Swagger)، Sidebar بـ 9 عناصر، المدراء والسجل `super_admin` فقط، `PermissionPicker` يمنح العرض تلقائياً مع التعديل ويزيل التابع عند إلغاء العرض. ربط `key ↔ id` من `GET /super-admin/permissions` ينتقل إلى ADM-61.

### ADM-45 — مواءمة الطلبات
- [x] **Completed — 2026-11-29.** Types الـ Swagger + mappers (`order-mappers.ts`)، فلتر الجدة (لمن يملك `grandmas.view`) وترتيب `sort`، العروض الأربعة أزرار فلترة على `/admin/orders`، 8 إجراءات بصلاحياتها، تفاصيل كاملة (أسعار، دفعات، استردادات، سجل الحالات). الأصل: الحالات والقيم من §6.1، الفلاتر من §6.2 (الأربعة عروض = فلاتر محفوظة على الجدول)، الإجراءات من §6.2 (approve/reject/status/cancel/shipment/PATCH paid+note/refunds)، التفاصيل من AdminOrder (timeline، المعاملات، الاستردادات، `grandma_contact`)، ملخص الجدة بلا بيانات العميل/الأسعار. حذف ما يخص `awaiting_payment`/`rejected`/`shipped`/`in_transit`/`failed`/`payment_deadline`/«ادفع الآن».

### ADM-46 — مواءمة الرئيسية
- [x] **Completed — 2026-11-29.** `GET /admin/dashboard` بكتل مشروطة بالصلاحيات، روابط البطاقات فقط لمن يملك عرض القسم، صفحات A بلا فلاتر. «أحدث الطلبات» تحت `dashboard.view_attention_orders` (س26).

### ADM-47 — حذف الملغى
- [x] **Completed — 2026-11-29.** حُذفت الأربعة + `settings-card` + مصادر معاينتها، ونُقل المدراء والسجل إلى `features/admins/` (حُذف الحذف والتفويض؛ مواءمة الحقول والـ Endpoints في ADM-60/62). أُزيلت مدخلات customers/categories/boxes من `part-a-routes.tsx` (تُبلَّغ A).

## Stage 2 — العملاء والتصنيفات والمواسم

### ADM-50 — قائمة العملاء
- [x] **Completed — 2026-11-30.** `/admin/customers`: الاسم، الهاتف، تاريخ الإنشاء، الحالة، بحث `q` (اسم/هاتف)، ترقيم من الخادم. **بلا عدد الطلبات والاشتراكات** (غير موجود في الـ API — س8).

### ADM-51 — ملف العميل
- [x] **Completed — 2026-11-30.** `/admin/customers/:id`: البيانات، العناوين (`customers.view_addresses`)، الطلبات والاشتراكات بترقيم 5 (`customers.view_orders_subscriptions`) مع روابط «كل طلبات/اشتراكات العميل» (C5). الأقسام بلا صلاحية لا تظهر؛ الباك يطلب أيضاً `orders.view`/`subscriptions.view` (س8).

### ADM-52 — التصنيفات والمواسم
- [x] **Completed — 2026-11-30.** `/admin/products/categories-seasons` (عنصر فرعي تحت «المنتجات»): تصنيفات (اسم، ظاهر/مخفي) ومواسم (اسم، بداية، نهاية ≥ البداية، الحالة من الباك). إضافة/تعديل بـ `products.create_edit`، القراءة بـ `products.view | products.create_edit`. لا حذف، والترقيم يُقطع من القائمة الكاملة (س10).

### Checkpoint 2
- [x] **Completed — 2026-11-30.** ملف العميل يعرض طلباته واشتراكاته، و«كل طلبات العميل» يفتح `/admin/orders?customer=ID` مفلتراً. رابط الاشتراكات `/admin/subscriptions?customer=ID` جاهز وينتظر دعم A للمعامل `customer` (C5).

## Stage 3 — Super Admin والصناديق والتغليف

### ADM-60 — إدارة المدراء
- [x] **Completed — 2026-11-30.** `/super-admin/admins`: قائمة (الاسم، الهاتف، النوع، عدد الصلاحيات، الحالة، تاريخ الإنشاء، فلتر الحالة، ترقيم — لا بحث نصي في الـ API)، إضافة (الاسم الأول/العائلة، الهاتف، كلمة مرور 8–128 + تأكيد، الصلاحيات → `permission_ids`)، تعديل (+ إعادة تعيين كلمة مرور اختيارية)، تعطيل/تفعيل بـ PATCH. لا حذف.

### ADM-61 — مصفوفة الصلاحيات
- [x] **Completed — 2026-11-30.** `EditPermissionsDialog`: 26 مفتاحاً في 7 أقسام، `PUT …/permissions` باستبدال كامل؛ المفاتيح ← ids من `GET /super-admin/permissions` (`usePermissionCatalog`).

### ADM-62 — سجل النشاطات
- [x] **Completed — 2026-11-30.** `/super-admin/activity-logs`: الوقت، المدير (الاسم من قائمة المدراء)، العملية (كما يرسلها الباك)، العنصر (نوع + رقم)، فلاتر المدير والفترة، ترقيم. لا فلتر لنوع العنصر (قيمه غير محددة — س21).

### ADM-63 — الصناديق
- [x] **Completed — 2026-11-30.** `/admin/products/boxes` (عنصر فرعي تحت «المنتجات»): قائمة (`?is_box=true`، بحث، فلتر حالة النشر، ترقيم) + `BoxFormDialog` (حقول المنتج مؤقتاً حتى C8، المحتويات من منتجات نفس الجدة أو بنود نصية، الرسالة الصوتية من رسائل نفس الجدة، قواعد التنفيذ والمخزون، الشحن معطّل إن وُجد محتوى غير قابل للشحن) + `BoxImagesDialog` (روابط فقط). الصلاحيات حسب الـ Swagger (`products.*`).

### ADM-64 — الرسائل الصوتية وQR
- [x] **Completed — 2026-12-01.** تبويب «الرسائل الصوتية»: اختيار الجدة، القائمة (العنوان، مشغّل، الحالة)، إضافة/تعديل (رفع أو رابط، مفعّلة/معطّلة) بصلاحيات `grandmas.*`. **لا QR** بقرار Farah.

### ADM-65 — خيارات التغليف
- [ ] **مؤجلة (رد الباك B20):** تطوير منتج منفصل يحتاج قراراً وعقداً؛ لا شاشة الآن. `wrapping_type` يبقى نصاً حراً.

### Checkpoint 3
- [x] **Completed جزئياً — 2026-11-30.** مدير النظام يضيف مديراً بصلاحياته ويعدّلها ويعطّله ويرى السجل ✅؛ الصندوق يُفتح مع رسالته الصوتية ويُحفظ عبر الـ API ✅ (لم يُختبر حفظ حقيقي بلا باك). إخفاء الأقسام لمدير بلا صلاحية مفعّل في الكود (الصلاحيات من `/me` منذ v3.1.0) ولم يُختبر مع باك حقيقي.

## Stage W — بعد تحديث الـ Swagger (رد الباك 2026-11-30)

> لا تبدأ أي مهمة هنا قبل نشر العقد المحدث في `docs/api/swagger.yaml` وإعادة توليد الـ Types وتحديث `ENDPOINTS.md`.

### ADM-70 — صلاحيات المدير من `/me` (B1)
- [x] **Completed — 2026-11-30 (v3.1.0).** الدخول والاستعادة يقرآن `GET /me` (`MyProfile.permissions`)، ويُعاد قراءته بعد أي `403` (مرة واحدة في كل مرة). `super_admin` كامل بالدور.

### ADM-71 — رفع الصور والصوت (B18)
- [x] **Completed — 2026-11-30 (v3.1.0).** `FileUploadButton`: صور الصندوق (`POST /admin/uploads/images` ثم ربط الرابط بالمنتج) والتسجيل الصوتي (`POST /admin/uploads/audio` يملأ `audio_url`)، مع فحص النوع والحجم في الواجهة (5/20 ميغابايت) وأخطاء 413/415 بالعربية. الإدخال اليدوي للرابط باقٍ.

### ADM-72 — عرض وتنزيل QR (B19)
- [x] **ملغاة — 2026-12-01 (قرار Farah: لا QR في الداشبورد).** حُذفت `VoiceQrDialog` وصورة المعاينة وعمود/إجراء QR وربط الرسالة في نموذج الصندوق.

### ADM-74 — أهلية الشحن على مستوى التصنيف (v3.1.0)
- [x] **Completed — 2026-11-30.** `Category.allows_shipping` (إلزامي في `CategoryInput`): عمود ومفتاح في التصنيفات، ونموذج الصندوق يعطّل الشحن إن كان التصنيف لا يسمح (إضافة لقاعدة المحتويات). R1: الباك أكد أنه الحقل المعتمد بدل اسم «الطبخات»، وأنه يجب أن يرفض الشحن لتصنيف لا يسمح (رمز الخطأ غير موثق بعد).

### ADM-73 — تحسينات العقد
- [ ] **لم تُنشر في v3.1.0.** حسب ما يُنشر لاحقاً: بحث الطلبات (B11)، أعداد العملاء (B15)، فرض صلاحيات العناوين والتاريخ (B3)، اسم المدير وترجمة قيم السجل (B22)، بحث المدراء (B23)، ترقيم المواسم والرسائل (B16).

---

## ADM-API — ربط الباك
- [x] **كود مكتمل — 2026-12-02** (type-check وbuild، وتجربة متصفح على خادم وهمي). كل endpoints الميزات على الباك عدا `GET /admin/dashboard` (mock). TanStack Query، فلاتر بالـ URL، إبطال دقيق، refresh واحد بين الطلبات والتبويبات. التفاصيل: `docs/API_INTEGRATION_REPORT.md`.
- [ ] **تجربة على الباك الحقيقي** (`docs/TEST_SCENARIOS.md`) — لم تُنفّذ: `VITE_API_BASE_URL` غير مضبوط.

# 11. Definition of Done

- **الكود:** Type Check ✅، Lint ✅، Build ✅. لا `any` بلا تعليق، لا كود ميت، لا console، لا استيراد بين Features.
- **المعمارية:** كل Feature تملك Services؛ الصفحات لا تستدعي API؛ Types من `shared/types/api`؛ لا حقل أو Endpoint خارج الـ Swagger.
- **الواجهة:** RTL، Responsive، Theme tokens، Loading/Empty/Error، ترقيم لكل قائمة، Header Comment.
- **القواعد:** الحالات والانتقالات من §6؛ الرفض والإلغاء بسبب؛ لا حساب أسعار في الواجهة.
- **الصلاحيات:** Sidebar + Route + Action بنفس المفاتيح؛ Super Admin وصول كامل.
- **التكامل:** العقود (§9) محدثة؛ A مبلَّغة بأي تغيير مشترك؛ لا تعديل في ملفات A.

---

# 12. الأسئلة المفتوحة (لا تُحل ذاتياً)

> **2026-11-30:** أسئلة الباك مجمّعة ومرتّبة بالأولوية في `docs/api/BACKEND_QUESTIONS.md` (B1–B23). القرار الداخلي الوحيد الباقي: س23 (عقد C6 مع A).

## 12.0 رد الباك (2026-11-30) — `docs/api/BACKEND_ANSWERS.md`

> القاعدة: لا يُستخدم أي حقل أو endpoint جديد قبل نشره في `swagger.yaml`.

**تعارضات مع concept — حسمتها Farah (2026-11-30):**
- **B7 / س1 — التأكيد التلقائي: نتبع الباك.** نجاح الدفع الإلكتروني يحوّل الطلب تلقائياً إلى `confirmed/paid`. «قبول» يظهر فقط لطلب `pending` نقدي؛ طلب `pending` إلكتروني غير مدفوع يعرض «بانتظار دفع العميل» مع «رفض» و«إلغاء». (يخالف concept §35 بقرار Farah.)
- **B14 / س7 — ساعات استقبال الجدة: تُلغى** (concept §36). أُزيلت من نموذج الطلب وصفحة التفاصيل؛ طُلب من الباك حذفها من العقد (R2).

**محسوم ومطبّق:**
- B2: الدخول بالهاتف لكل الأدوار، بلا فرض صيغة (مطبّق: 6–20 فقط).
- B5: الـ 26 مفتاحاً فقط (مطبّق).
- B6: الباك يحذف الكتل غير المسموحة؛ «أحدث الطلبات» لم تعد مربوطة بـ `dashboard.view_attention_orders` في الواجهة (2026-11-30). مفتاحها مفتوح عند الباك.
- B9: الرفض = `cancelled` مع `cancel_reason`؛ الاسترداد يدوي، والجزئي يُبقي الحالة `paid` حتى يكتمل المبلغ (v3.3.4). الواجهة تعرض `reject_reason` و`cancel_reason` إن وُجدا، وزر الاسترداد للملغي المدفوع (شرط الإلغاء غير موثق عندهم).
- B10: إلغاء الإدارة من `pending`/`confirmed`، و`can_cancel` للعميل فقط (مطبّق؛ الواجهة لا تستخدم `can_cancel` للإدارة).
- B12: إجمالي السطر = الكمية × سعر الوحدة للعرض (مطبّق 2026-11-30).
- B13: `delivery_date` = موعد التسليم المجدول أو أقرب موعد؛ لا يُسمّى «تاريخ إرسال/مناسبة» (العمود «موعد التسليم» مطابق).
- B17: الرسائل الصوتية بـ `grandmas.view` / `grandmas.create_edit` (مطبّق).
- B19: التسجيل ثابت لنوع الصندوق (لا علاقة بالطلب) — مطابق.
- B20: لا خيارات تغليف ولا شاشة إدارة الآن (ADM-65 مؤجلة بقرار الباك).

**نُشر وطُبّق:** v3.1.0 — B1 (`/me.permissions`)، B18 (الرفع)، `Category.allows_shipping`؛ v3.3.0 — `PermissionKey` enum، حذف `reject_reason` (الرفض = `cancel_reason`). B19 (QR) نُشر لكن **لا يُستخدم** بقرار Farah. الباقي المفتوح: `docs/api/BACKEND_OPEN_ITEMS.md`.

**ما زال ينتظر الباك:** B3 فرض صلاحيات العناوين وتاريخ العميل والحقول المنفصلة، B4 سلوك حفظ مجموعة ناقصة، B11 بحث الطلبات، B15 أعداد العملاء، B16 توحيد ترقيم المواسم والرسائل، B21 الشحن مع بند نصي، B22 اسم المدير وقيم السجل، B23 بحث المدراء.

**الطلبات والدفع**
- ~~**س1 — التأكيد التلقائي**~~ **محسوم (Farah، 2026-11-30): نتبع الباك** (§12.0 B7).
- **س2 — الرفض والاسترداد:** concept: رفض المدفوع ⇒ `refunded` تلقائياً، و`cancel_reason` للرفض والإلغاء. الـ Swagger: `reject_reason` حقل منفصل، والاسترداد يُسجَّل يدوياً عبر `/refunds` ويسمح بالجزئي (C-04 مفتوح عند الباك: متى يصبح `refunded` بعد استرداد جزئي؟).
- **س3 — إلغاء الإدارة:** الـ Swagger يحصره في `pending`/`confirmed`؛ concept «وفق السياسة وقرار Backend».
- **س4 — ترتيب الدفع في الشحن/المناسبات:** concept: الدفع قبل إرسال الطلب (يصل `pending`+`paid`). الـ Swagger: `POST /orders` ثم `POST /payments` (`gateway_action` شكله TBD، M-05) ⇒ قد يظهر طلب شحن `pending`+`unpaid` في الجدول. كيف يتصرف زر القبول؟
- **س5 — البحث:** فلتر «العميل أو رقم الطلب» (concept §15) بلا معامل `q` في `GET /admin/orders`، ولا `order_number` غير `id`.
- **س6 — حقول تفاصيل ناقصة:** صورة المنتج، وحدة البيع، إجمالي السطر، محتويات الصندوق داخل الطلب، ملاحظات التحضير لكل منتج — غير موجودة في `OrderItem`.
- ~~**س7 — ساعات استقبال الجدة**~~ **محسوم (Farah، 2026-11-30): تُلغى** (§12.0 B14).
- **س9 — `delivery_date`:** معناه حسب النوع مفتوح عند الباك (A-05): تاريخ تسليم أم إرسال للشحن أم تاريخ المناسبة؟

**العملاء**
- **س8 — العملاء:** القائمة لا تعيد عدد الطلبات والاشتراكات (مطلوب في concept §21 والتقسيم). `customers.view_addresses` و`customers.view_orders_subscriptions` موجودان في الـ enum لكن لا يفرضهما أي Endpoint: العناوين تعود مع `customers.view`، والسجل يتطلب `orders.view`/`subscriptions.view`. مدير يملك `customers.view_orders_subscriptions` بلا `orders.view` سيحصل على 403.

**الكتالوج والصناديق**
- **س10 — التصنيفات/المواسم/الرسائل الصوتية:** لا `DELETE` للتصنيفات والمواسم، وقوائم التصنيفات والمواسم والرسائل الصوتية مصفوفات بلا ترقيم (قاعدة «كل القوائم بترقيم»). كيف يُميَّز تصنيف «صناديق»/«طبخات» (M-23)؟
- **س11 — صلاحيات بأسماء قديمة في أوصاف الـ Swagger:** `events`، `gifts`، `categories`، `boxes_gifts` ليست من الـ 26. نعتمد `x-required-permission` الفعلي؟
- ~~**س12 — مكان الشاشات**~~ **محسوم (2026-11-30):** عناصر فرعية تحت «المنتجات» في الـ Sidebar (§8).
- **س13 — صلاحيات الرسائل الصوتية:** التقسيم: «تتبع صلاحيات المنتجات». الـ Swagger: `grandmas.view` / `grandmas.create_edit` ومسارها تحت `/admin/grandmas/{id}` (Feature A).
- ~~**س14 — QR**~~ **محسوم (2026-11-30):** لا مكتبة في الداشبورد؛ صورة الرمز يعيدها الباك مع الصندوق (سؤال الحقل: B19).
- ~~**س15 — الرفع**~~ **محسوم (v3.1.0):** `POST /admin/uploads/images|audio` (S3) تعيد رابطاً ثابتاً.
- **س16 — خيارات التغليف:** لا Endpoint ولا Schema؛ `wrapping_type` نص حر (M-10). قائمة ثابتة في الواجهة أم ننتظر الباك؟

**Auth والصلاحيات**
- ~~**س17 — صلاحيات المدير الحالي**~~ **محسوم (v3.1.0):** `GET /me` يعيد `permissions` للأدمن.
- **س18 — معرّف دخول الأدمن:** الـ Swagger `phone` (M-01 «غير محدد للأدمن»)، والكود الحالي بريد.
- ~~**س19 — حفظ الـ refresh token**~~ **محسوم (Farah، 2026-11-29):** `localStorage`، والـ access token في الذاكرة.
- **س22 — منح العرض تلقائياً:** في الواجهة (PermissionPicker) أم يفرضه الباك؟ ومفاتيح بلا Endpoint (`products.manage_price_stock`, `products.manage_availability_publish`, `grandmas.change_status`): تظهر في المصفوفة كما هي؟

**ADM-API (2026-12-02)**
- **س27:** أسماء الحقول في `details[].field` هل تطابق أسماء الـ body دائماً؟
- **س28:** نموذج الصندوق يحتاج `grandmas.view` لقائمة الجدات؛ هل تُمنح مع `products.create_edit`؟
- **س29:** `cancel_deadline` دائماً `null` (v3.3.4) بخلاف concept §4؛ هل عُدّل القرار؟
- **س30:** هل يرد `/auth/refresh` بـ 401 أم 403 لحساب معطّل؟

**بيئة العمل**
- ~~**س20 — MSW**~~ **محسوم (2026-11-30):** لا MSW؛ `src/preview/` بشكل الـ Swagger وسطر تبديل لكل Feature.
- **س21 — سجل النشاطات:** `ActivityLog` يعيد `user_id` فقط (لا اسم)، والعمليات وأنواع العناصر مفتوحة (M-15) فتُعرض كما يرسلها الباك (مثل `order.rejected`). حالياً الأسماء من `/super-admin/admins` (أول 100). نطلب الاسم في الـ response + قائمة ثابتة بقيم `action`/`entity_type` لترجمتها وفلترتها؟
- **س23 — عقد C6:** إن كانت الـ Types مولّدة من الـ Swagger، هل يبقى على A كتابة Types/handlers لـ Category/Season/Box/VoiceMessage، أم handlers فقط (حسب س20)؟
- ~~**س24 — `cart`**~~ **محسوم (2026-11-30):** لا سلة في الداشبورد (السلة في الموقع).
- **س26 — «أحدث الطلبات» في الرئيسية:** concept §14 لا يربطها بصلاحية، والـ Swagger يعيدها مع الكتل. وضعتها مؤقتاً تحت `dashboard.view_attention_orders`. هل هذا صحيح؟
- ~~**س25 — البنية**~~ **محسوم (2026-11-30):** الرئيسية `dashboard-home` مستقلة، والسجل داخل `admins/` (§5).

---

# 13. Header Comment (إلزامي لكل Component/Hook/Page/Service)

```tsx
/**
 * @component OrdersTable
 * @feature orders
 * @purpose Displays the unified orders table.
 * @data Receives orders through the orders feature hook.
 * @rules Does not implement order status transitions.
 * @uses DataTable, StatusBadge
 * @used-by OrdersPage
 * @spec concept.md §15 · swagger GET /admin/orders
 */
```

نفس الصيغة لـ `@hook` و`@page` و`@service`. التعليق يطابق الوظيفة الفعلية للملف.
