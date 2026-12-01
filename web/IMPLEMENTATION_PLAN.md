# IMPLEMENTATION_PLAN.md
# مونة الجدّات — Part B · الموقع (web/)

> المرجع التنفيذي لعمل Part B داخل `web/`. أُنشئ **2026-12-01** من `docs/concept.md` و`docs/api/swagger.yaml` (OpenAPI 3.0.3، **v3.3.0**) وتقسيم العمل (كما نقلته Farah في رسالة 2026-12-01). القالب: `docs/reference-admin/` (قالب فقط، ليس محتوى).
>
> **أولوية المصادر عند التعارض:** `concept.md` > تقسيم العمل (الملكية) > Swagger (شكل الـ API والحقول والـ Endpoints) > Figma (الشكل) > هذه الخطة.
> **أي تعارض لا يُحل ذاتياً:** يُكتب في §12 ويُرفع لـ Farah.

---

# 0. طريقة العمل

1. اقرأ `CLAUDE.md` ثم هذه الخطة. من `concept.md` اقرأ الأقسام المرتبطة بالمهمة فقط (الفهرس في §6.0).
2. **الـ Swagger:** لا تقرأه كاملاً. ابدأ بـ `docs/api/ENDPOINTS.md` (مولَّد) ثم `sed -n 'L,+60p' docs/api/swagger.yaml`. لا تعدّل `swagger.yaml`. عند تغيّره: `python -I docs/api/gen-endpoints-index.py` (من `web/`).
3. لا تخمّن Endpoint أو حقلاً غير موجود في الـ Swagger، ولا حقلاً غير موجود في Figma. الناقص يُسجَّل في §12.
4. مهمة واحدة في كل مرة: خطة 3–6 أسطر (الهدف، الملفات، Endpoints، التحقق) ثم انتظار الموافقة.
5. كل ميزة على فرع خاص من `main` (`feat/web-b-<feature>`). commits صغيرة محلياً. لا push ولا PR ولا merge إلا بطلب.
6. بعد كل مهمة: حالة المهمة هنا ← سجل التقدم §14 ← `CLAUDE.md` (فقط إن تغيّر سياق دائم).
7. لا تدّعِ نجاح اختبار لم يُشغَّل.

---

# 1. السياق

- «مونة الجدّات» متجر موحد لعدة جدّات: منتجات ومونة وصناديق واشتراكات وهدايا ومناسبات وطلبات مجدولة وشحن خارجي.
- الموقع للعميل فقط (`role = customer`). الزائر يتصفح فقط؛ أي فعل يحتاج حساباً يحوّله للدخول ثم يعيده لنفس الصفحة ويكمل (concept §3.8).
- **عربي فقط (RTL)** بلا مبدّل لغات. كل القوائم **بترقيم صفحات**.
- السلة محلية (LocalStorage) لكل حساب، والـ Backend يعيد التحقق والتسعير عند Checkout.
- الدفع لكل الطلبات داخل Checkout فقط («ادفع الآن» محذوف من طلباتي).

---

# 2. الملكية والنطاق

## 2.1 Part B (أنا) — 20 نقطة

| البند | النقاط | النطاق |
|---|---|---|
| Auth | 4 | تسجيل + OTP + دخول + استعادة كلمة المرور |
| حسابي | 3 | الملف الشخصي (الاسم، تغيير الهاتف بـ OTP، كلمة المرور) + العناوين |
| السلة | 3 | LocalStorage لكل حساب + قاعدة منع الخلط (نوع طلب واحد، جدة واحدة) + صفحة السلة |
| Checkout الموحد | 5 | عادي، مجدول، شحن، مناسبة، هدية + preview + الدفع (redirect) |
| طلباتي | 3 | القائمة + التفاصيل + Timeline + الإلغاء (بدون «ادفع الآن») |
| الإشعارات + HeaderActions | 2 | صفحة الإشعارات + السلة والجرس وقائمة الحساب في slot الـ Header |
| **أساس مشترك (أولوية)** | — | `useAuth` و`useCart` بواجهتيهما النهائية (عقد #1 و#2) + الـ API client + Types مولّدة |

## 2.2 Part A (لا تعدّل)

Foundation الموقع، Layout، Header/Footer، ProductCard، الصفحة الرئيسية، المنتجات، الجدّات، الصناديق، كتالوجات الشحن والمناسبات، الاشتراكات، التقييمات، الصفحات الثابتة.
مجلدات A الحالية: `src/layouts/`، `src/app/router.tsx`، `src/components/` (`shared/` و`ui/`)، `src/lib/`، `src/api/`، `src/mocks/` (الموجود)، `src/features/{home,products,product-detail,box-detail,grandmas,grandma-detail,subscriptions}`، `src/index.css`، `src/main.tsx`، `src/App.tsx`.
**مسموح فقط:** إضافة أسطر في Router (مسارات B) وفي تجميع الـ MSW handlers وفي slot الـ Header. أي تعديل آخر يُطلب من A.

## 2.3 التوقيت

صفحات B تبدأ بعد انتهاء A من الـ Layout (نهاية اليوم 3). **الحالة الفعلية (2026-12-01):** `MainLayout` و`Navbar` و`Footer` والـ Router والتوكنات موجودة — راجع §12 (س4، س5).

---

# 3. المبادئ المعمارية

- `Page → Feature Hook → Feature API Service → Shared API Client → Backend`. لا axios داخل Components، ولا URLs داخل Pages.
- ممنوع الاستيراد بين Features؛ المشترك في `src/shared/`.
- Backend مصدر الحقيقة: الأسعار، الرسوم، التوفر، الجدولة، `can_cancel`، `cancel_deadline`، الحالات. الواجهة لا تحسب سعراً نهائياً (المجموع في السلة للعرض فقط).
- `status` منفصل عن `payment_status`. `order_type` = `regular | shipping | event`؛ المجدول والهدية أعلام (`is_scheduled`، `is_gift`).
- القراءة عبر TanStack Query (مثبتة ومستخدمة عند A)، والنماذج React Hook Form + Zod (مثبتتان)، والحالة العامة (الجلسة والسلة) Zustand (مثبتة). لا مكتبة جديدة دون موافقة.
- **Mock:** MSW (مستخدم عند A) بمفتاح env للتبديل بين mock والباك الحقيقي. handlers B بنفس شكل الـ Swagger وفي ملفات B.

---

# 4. التقنيات (المثبتة فعلياً في `web/package.json`)

React 19، TypeScript 6، Vite 8، Tailwind v4، shadcn 4 (style `radix-nova`، `rtl: false` — س3)، radix-ui، lucide-react، react-icons، axios، TanStack Query 5، React Hook Form 7 + `@hookform/resolvers`، Zod 4، Zustand 5، `input-otp`، sonner، date-fns 4، react-day-picker 10، embla-carousel، MSW 3 (dev)، `openapi-typescript` 7 (dev)، Prettier + tailwind plugin.
الخطوط: Cocon Next Arabic (محلي في `public/fonts`) ثم Cairo Variable.
Scripts الحالية: `dev`، `build` (`tsc -b && vite build`)، `lint`. **تُضاف (B):** `gen:api-types`. Type check: `npx tsc -p tsconfig.app.json --noEmit`.

---

# 5. البنية المقترحة لملفات B

```
src/
  shared/                      ← B (عقود #1 #2 وأساس الـ API)
    api/        api-client.ts (Bearer + refresh + ErrorResponse) · api-error.ts · token-store.ts · env.ts
    types/api/  schema.d.ts (مولَّد، لا يُعدَّل) · index.ts (re-exports)
    auth/       auth-store.ts · useAuth.ts · RequireAuth.tsx · auth-redirect.ts (return-to)
    cart/       cart-store.ts (LocalStorage لكل حساب) · cart-rules.ts (منع الخلط) · useCart.ts
  features/
    auth/          pages (Login, Register) · components (OtpDialog...) · api · schemas · labels.ts
    account/       profile · addresses
    cart/          CartPage · CartConflictDialog
    checkout/      CheckoutPage · steps · api (preview/create/payments) · PaymentReturnPage
    my-orders/     OrdersPage · OrderDetailsPage · OrderTimeline · CancelOrderDialog
    notifications/ NotificationsPage · api
    header-actions/ HeaderActions (Cart badge, Bell, AccountMenu)
  mocks/handlers/  auth.ts · account.ts · orders.ts · notifications.ts  ← B (تُضاف لـ handlers.ts بسطر)
```
المسارات (تُضاف للـ Router بأسطر فقط): `/login`، `/register`، `/forgot-password`، `/account/*`، `/cart`، `/checkout`، `/checkout/payment-return`، `/account/orders`، `/account/orders/:orderId`، `/account/notifications`.

---

# 6. مرجع الدومين المختصر

## 6.0 فهرس concept.md (للموقع، Part B)

| الموضوع | القسم | السطر |
|---|---|---|
| التعارضات المحسومة | «قبل البدء» | 5 |
| التسجيل والدخول والاستعادة | §3.8 | 251 |
| حسابي (ملف، عناوين، طلباتي، تفاصيل، إلغاء، إشعارات، خروج) | §3.9 | 284 |
| الطلبات المجدولة | §4 | 383 |
| السلة + Checkout + سياسة الدفع | §5 | 446 |
| الهدايا | §7 | 626 |
| المناسبات | §8 | 649 |
| التوصيل والشحن | §9 | 705 |
| حالات الطلب والدفع | §10 | 746 |
| قواعد الموقع الثابتة، الترقيم واللغة | §11 | 843 |
| إشعارات العميل | §27 | 1396 |
| مصفوفة التوافق + تحقق Backend | §28 | 1403 |

## 6.1 Auth (Swagger)

| الخطوة | Endpoint | Body | نجاح | أخطاء |
|---|---|---|---|---|
| تسجيل | `POST /auth/register` | `RegisterRequest`: first_name, last_name (1–100)، phone، password (8–128)، confirm_password، accept_terms=true | 202 `OtpSentResponse` {phone, expires_at} | 409، 422، 429 |
| تحقق التسجيل | `POST /auth/register/verify-otp` | `OtpVerifyRequest` {phone, code: 6 أرقام} | 201 `AuthResponse` | 400 `INVALID_OTP`، 422، 429 |
| دخول | `POST /auth/login` | `LoginRequest` {phone, password} | 200 `AuthResponse` | 401، 403 (disabled)، 422، 429 |
| تجديد | `POST /auth/refresh` | {refresh_token} | 200 `AuthResponse` (rotated) | 401 |
| خروج | `POST /auth/logout` | {refresh_token} | 204 | 401 |
| استعادة | `/auth/password/forgot` → `/verify-otp` → `/reset` | phone → {phone, code} → {reset_token, password, confirm_password} | 202 → `ResetTokenResponse` → … | |

`AuthResponse` = {access_token (JWT 15 د)، refresh_token (30 يوم، rotating)، token_type: Bearer، user: `User`}. OTP: 6 أرقام، 5 دقائق، 5 محاولات. `PhoneNumber`: 6–20 حرفاً، الصيغة غير محددة (E.164 مقترحة). `429` مع `Retry-After`.

## 6.2 الحساب

`GET/PATCH /me` (الاسم فقط)، `PUT /me/password`، `POST /me/phone/change-request` + `/me/phone/verify-otp`، `/me/addresses` CRUD (حد 5 عناوين نشطة → `ADDRESS_LIMIT_REACHED`؛ حقول: delivery_zone_id, city, street, phone, is_default…)، `GET /delivery-zones`.

## 6.3 السلة و Checkout

- لا Endpoint للسلة. `POST /orders/preview` (`CheckoutRequest`) يعيد `OrderPreview` (grandma, is_scheduled, scheduling_required, items, subtotal, fee_amount, total_amount).
- `POST /orders` (`CreateOrderRequest` = CheckoutRequest + payment_method_id + expected_total_amount) → 201 `Order`؛ 409 `PRICE_CHANGED` (مع preview) أو `OUT_OF_STOCK`.
- قواعد `CheckoutRequest`: regular ⇒ `address_id` (إلا الهدية) + للمجدول `delivery_date` و`delivery_period_id`؛ shipping ⇒ `shipping` (`ShippingDetailInput`)؛ event ⇒ `event` (`EventDetailInput`) و`is_gift=false`؛ `is_gift` ⇒ `gift` (`GiftDetailInput`).
- مرجعيات: `/delivery-zones`، `/delivery/availability`، `/payment-methods`، `/shipping-countries`.
- الدفع الإلكتروني: `POST /payments` {payment_method_id, order_id} → `PaymentInitiation.gateway_action` (شكله TBD، M-05). عقد #8: redirect لـ `payment_url` — س7.
- أهلية القناة من `Product.channels` {regular, shipping, event}، والجدة من `Product.grandma`.

## 6.4 طلباتي والإشعارات

`GET /orders?tab=in_progress|completed|cancelled` (+page, limit) → `OrderSummaryPage`؛ `GET /orders/{id}` → `Order` (timeline، can_cancel، cancel_deadline)؛ `POST /orders/{id}/cancel` {reason?} (409 `INVALID_STATE_TRANSITION`). `GET /me/notifications`، `PATCH /me/notifications/{id}` (read). الحالات: `OrderStatus`، `PaymentStatus`، `NotificationType`.

## 6.5 أخطاء موحدة

`ErrorResponse` = `{ error: { code, message (عربي), details?: [{field, code, message}], request_id? } }`. 422 = أخطاء حقول (`details[].field` مثل `items[0].quantity`)، 409 = تعارض قواعد، 401 = جلسة، 429 = تجاوز المحاولات. القوائم `{ data, meta: {page, limit, total, total_pages} }`. الـ IDs نصوص.

---

# 7. القواعد

- RTL بخصائص منطقية فقط (`ms/me/ps/pe/start/end/text-start/text-end`)، ممنوع `ml/mr/pl/pr/left/right`. الأيقونات الاتجاهية `rtl:rotate-180`.
- نصوص UI عربية في `labels.ts` لكل Feature؛ أسماء الكود إنجليزية.
- الألوان والخطوط من التوكنات في `src/index.css` فقط (لا hex في المكونات).
- **التصميم المرجعي Figma:** يُنفَّذ كما هو (توزيع، مسافات، خطوط، ألوان، حالات). **ملف Figma قراءة فقط** — لا تعديل ولا تعليق.
- لا حقل في فورم غير موجود في Figma أو Swagger؛ عند الاختلاف → §12.
- Header Comment لكل Component/Hook/Page/Service/ملف api (§13)، يُحدَّث مع كل تعديل.

---

# 8. التحقق والحالات

كل شاشة: loading، error (رسالة `error.message`)، validation (422 تحت الحقل، 409 رسالة عامة)، empty حيث يلزم، disabled أثناء الإرسال. 429 يعرض الانتظار من `Retry-After`.

---

# 9. العقود

| # | العقد | المالك → المستهلك | الحالة |
|---|---|---|---|
| 1 | `useAuth()` — `{ user, status: 'loading'│'authenticated'│'guest', isAuthenticated, login, logout, requireAuth(returnTo?) }` + `RequireAuth` | B → A | الواجهة النهائية في WB-01 (stub مقبول) |
| 2 | `useCart()` — `{ items, orderType, grandma, count, subtotal, canAdd(product, orderType), add(...)→ ok│conflict, setQuantity, remove, clear, replaceWith(...) }` + `CartConflictDialog` | B → A | الواجهة النهائية في WB-01؛ المنطق في WB-05 |
| 3 | HeaderActions: A تترك slot فارغاً في الـ Header، B تعبّيه | A → B | بانتظار slot (س5) |
| 8 | الدفع الإلكتروني: الـ Backend يعيد `payment_url` ونعمل redirect بأنفسنا. للطلبات الدفع في Checkout فقط | Backend → B | يتعارض مع شكل الـ Swagger (س7) |
| — | API client + Types المولّدة (`src/shared/`) | B → A | WB-01 (س1، س2) |

باقي عقود التقسيم (#4–#7) غير موجودة في الـ repo — س8.

---

# 10. المهام

الحالات: ⬜ لم تبدأ · 🟨 قيد العمل · ✅ منجزة · ⛔ محجوبة

## Stage 1 — الأساس (أولوية، تعتمد عليه A)

### WB-01 — API client + Types + useAuth/useCart (واجهات نهائية) ⬜
فرع `feat/web-b-auth`. `src/shared/api/` (axios، base URL من `VITE_API_BASE_URL`، Bearer، refresh تلقائي عند 401 مع طابور، `ApiError` من `ErrorResponse`، `PaginatedResponse<T>`)؛ `gen:api-types` → `src/shared/types/api/schema.d.ts`؛ `useAuth` (Zustand + persist للتوكنات) و`useCart` بواجهتيهما النهائية (الـ cart stub مقبول). مفتاح `VITE_API_MOCKING` (س6). التحقق: tsc + lint + build.

### WB-02 — Login + Sign up + OTP popups (Figma) ⬜
بعد قراءة Figma (section «auth») والموافقة على التقرير. `/login`، `/register`، OTP dialog. ربط `/auth/register` → `/auth/register/verify-otp` → جلسة؛ `/auth/login`. handlers MSW للـ auth. حالات loading/error/422/409/429.

## Stage 2 — إكمال Auth

### WB-03 — استعادة كلمة المرور ⬜ (تحتاج شاشات Figma وموافقة)
### WB-04 — الجلسة الكاملة ⬜
refresh/logout، `RequireAuth` + return-to للزائر (concept §3.8)، إعادة المحاولة بعد الدخول.

## Stage 3 — السلة

### WB-05 — منطق السلة ⬜
LocalStorage لكل حساب، نوع طلب واحد + جدة واحدة + أهلية القناة، `CartConflictDialog` (احتفاظ/إفراغ) دون تغيير قبل اختيار العميل.
### WB-06 — صفحة السلة ⬜
صور، اسم الجدة، السعر والوحدة، الكمية، حذف، المجموع، نوع الطلب وعلامة «مجدول».

## Stage 4 — الحساب والهيدر

### WB-07 — HeaderActions ⬜ (⛔ حتى slot من A)
السلة (عدّاد)، الجرس (عدد غير المقروء)، قائمة الحساب (حسابي، طلباتي، الإشعارات، خروج) / دخول للزائر.
### WB-08 — الملف الشخصي ⬜
الاسم، تغيير الهاتف بـ OTP، تغيير كلمة المرور.
### WB-09 — عناويني ⬜
CRUD + افتراضي + المنطقة من `/delivery-zones` + حد 5.

## Stage 5 — Checkout الموحد

### WB-10 — هيكل Checkout + preview + PRICE_CHANGED ⬜
### WB-11 — عادي ومجدول (عنوان، أقرب موعد/اختيار موعد من `/delivery/availability`، نقدي/إلكتروني) ⬜
### WB-12 — شحن خارجي (`ShippingDetailInput`) ⬜
### WB-13 — مناسبة (`EventDetailInput`) ⬜
### WB-14 — الهدية (`GiftDetailInput`، عادي/مجدول/شحن فقط) ⬜
### WB-15 — الدفع الإلكتروني (redirect، عقد #8) + صفحة العودة ⬜ (س7)

## Stage 6 — طلباتي والإشعارات

### WB-16 — طلباتي (تبويبات + ترقيم) ⬜
### WB-17 — تفاصيل الطلب + Timeline + معلومات حسب النوع ⬜
### WB-18 — الإلغاء (`can_cancel`، زر معطّل مع السبب، سبب اختياري) ⬜
### WB-19 — صفحة الإشعارات (ترقيم + تعليم كمقروء) ⬜

---

# 11. Definition of Done

- **الكود:** Type check ✅، Lint ✅، Build ✅. لا `any` بلا تعليق، لا console، لا استيراد بين Features.
- **المعمارية:** الصفحات لا تستدعي API؛ Types من `@/shared/types/api`؛ لا حقل أو Endpoint خارج الـ Swagger.
- **الواجهة:** مطابقة Figma، RTL منطقي، Responsive، توكنات فقط، loading/error/validation/empty، Header Comment.
- **التكامل:** handlers MSW بشكل الـ Swagger؛ يعمل مع `VITE_API_MOCKING=false` + `VITE_API_BASE_URL`؛ لا تعديل في ملفات A إلا إضافة أسطر مسموحة؛ العقود §9 محدثة.

---

# 12. الأسئلة المفتوحة (لا تُحل ذاتياً)

| # | السؤال | المصادر |
|---|---|---|
| س1 | A أنشأت `src/api/client.ts` (axios بـ `baseURL: "/api/v1"` ثابت، بلا توكن) و`src/api/schema.d.ts` (من Swagger قديم، بلا script). المطلوب client B في `src/shared/` + Types في `shared/types/api`. هل تنتقل Features A للـ client الجديد (من يعدّل؟) أم يبقى الاثنان مؤقتاً؟ | الكود ↔ الرسالة |
| س2 | يوجد Swagger قديم `web/docs/swagger.yaml` (v3.0.0، لـ A) والجديد `web/docs/api/swagger.yaml` (v3.3.0). أيهما المرجع للطرفين؟ هل يُحذف القديم (ملف A)؟ | الـ repo |
| س3 | shadcn: `components.json` بـ `style: radix-nova` و`rtl: false` (لم يُطبَّق `migrate rtl`). المكونات الجديدة لن تكون RTL تلقائياً. هل تفعّل A `rtl: true`؟ | Foundation A |
| س4 | التوكنات: ألوان الهوية في `@theme` كـ `brand-*` + توكنات shadcn، لكن `Navbar` يستخدم hex ثابتة (`#fffdf8`، `#fafafa`). لا توكنات للمسافات/الأحجام النصية. إن احتاج Figma لوناً غير موجود: أطلبه من A أم أضيفه؟ | Foundation A ↔ Figma |
| س5 | لا يوجد slot في `Navbar`؛ يحتوي زر سلة ثابتاً `/cart` بلا عدّاد. هل تضيف A الـ slot وتزيل زرها؟ | عقد #3 |
| س6 | `main.tsx` (A) يشغّل MSW دائماً في DEV بلا مفتاح env. مفتاح التبديل يتطلب تعديل `enableMocking` (أكثر من إضافة أسطر). أعدّله أنا (سطر شرط) أم A؟ واسم المفتاح `VITE_API_MOCKING`؟ والـ base URL: `VITE_API_BASE_URL` افتراضياً `/api/v1`؟ | الرسالة ↔ قاعدة A |
| س7 | عقد #8 يقول `payment_url`، والـ Swagger يعيد `PaymentInitiation.gateway_action` (شكل TBD، M-05) عبر `POST /payments` بعد إنشاء الطلب. أي حقل نقرأ للـ redirect؟ وما صفحة العودة؟ | عقد #8 ↔ Swagger |
| س8 | تقسيم العمل الكامل (العقود #1–#8) غير موجود في الـ repo. هل تضيفينه لـ `docs/` لأعتمد نص العقود #4–#7؟ | تقسيم العمل |
| س9 | concept: الدفع الإلكتروني الناجح يبقي الطلب `PENDING` حتى تؤكد الإدارة. الـ Swagger (v3.3.0): أي دفع ناجح يحوّل الطلب تلقائياً لـ `confirmed`. (الداشبورد اتبع الباك، B7.) أيهما يعرضه الموقع؟ | concept ↔ Swagger |
| س10 | الـ Swagger متناقض داخلياً: `CheckoutRequest` يقول `payment_method_id` مرفوض لـ shipping/event، و`CreateOrderRequest` يقول مطلوب لكل الأنواع. | Swagger |
| س11 | لا Endpoint لإعادة إرسال OTP. هل «إعادة الإرسال» = إعادة استدعاء `/auth/register` بنفس البيانات؟ (يُحسم بعد رؤية Figma) | Swagger |
| س12 | خيارات التغليف للهدية: `wrapping_type` نص حر (M-10)، لا قائمة. ماذا نعرض في Checkout؟ | concept §7 ↔ Swagger |
| س13 | صيغة الهاتف غير محددة (E.164 مقترحة). هل نُدخل رمز الدولة تلقائياً (+963؟) أم يكتبه العميل كاملاً؟ | Swagger ↔ Figma |

---

# 13. Header Comment (إلزامي)

```tsx
/**
 * @component OtpDialog
 * @feature auth
 * @purpose Collects the 6-digit SMS code after registration.
 * @data Calls verifyRegistrationOtp through useRegister.
 * @rules Code is exactly 6 digits; shows 400 INVALID_OTP and 429 retry time.
 * @uses InputOTP, Dialog
 * @used-by RegisterPage
 * @spec concept.md §3.8 · swagger POST /auth/register/verify-otp · Figma auth/OTP
 */
```
نفس الصيغة لـ `@hook` و`@page` و`@service` و`@store`. التعليق يطابق الوظيفة الفعلية ويُحدَّث مع كل تعديل؛ اقرأه بدل قراءة الكود.

---

# 14. سجل التقدم

| التاريخ | المهمة | الفرع | ملاحظات |
|---|---|---|---|
| 2026-12-01 | المرحلة 0–1: الفرع + الخطة + CLAUDE.md + ENDPOINTS.md | `feat/web-b-auth` | نُسخت المراجع إلى `web/docs/` (concept، swagger v3.3.0، reference-admin). بانتظار موافقة Farah على الخطة. |
