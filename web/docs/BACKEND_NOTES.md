# ملاحظات الباك لـ Part B (فحص قراءة فقط)

> **قرار Farah (2026-12-03):** اعتُمدت السياسة (القسم 6)، ونمشي حسب الباك في ب1 وب2 حتى يردّ الفريق (`BACKEND_MESSAGE.md`).

- الباك: `D:\mouneh-backend\mouna`، HEAD `8055746`. الفحص 2026-12-03. المسارات تحت `src/` (و`M/` = `src/modules/`).
- **من قراءة الكود، لا من التجربة.** السيرفر لم يكن يعمل وقت كتابة الملف.
- العقد: `docs/api/swagger.yaml` v3.4.0. التعارضات أسئلة، لم تُحل ذاتياً.

## 1. الملاحظات العامة

| الموضوع | الملاحظة | المرجع |
|---|---|---|
| CORS | القائمة من `CORS_ORIGIN` مع credentials، ولا `exposedHeaders`: الواجهة لا تقرأ `X-Request-Id` ولا `Retry-After` | `main.ts:36` |
| شكل الخطأ | `error.{code,message,details,request_id}`، و`preview` بالمستوى الأعلى عند `PRICE_CHANGED` | `common/filters/http-exception.filter.ts:23,55,72` |
| التحقق | أي حقل زائد يُرفض 422؛ النصوص الرقمية تتحول إلى أرقام (إرسال IDs نصوص مقبول) | `common/create-validation-pipe.ts:45,47` |
| الحدّ 429 | 5 طلبات لكل 10 دقائق وحظر 10 دقائق، على register وlogin وforgot ونقطتي verify-otp | `M/identity/auth/auth.controller.ts:20-63`، `common/throttler.guard.ts:11` |
| Idempotency-Key | غير مدعوم إطلاقاً (grep بلا نتائج)، فالحماية من الضغط المزدوج على الواجهة فقط | — |
| أنواع الـ IDs | أرقام في العناوين والدفع والمنتجات والاشتراكات؛ نصوص في الطلبات والإشعارات. Swagger يقول نصوص | `M/identity/addresses/addresses.service.ts:205`، `M/payments/payment-status.service.ts:45`، `M/orders/order-response.mapper.ts:23` |

## 2. Auth والحساب

| الملاحظة | المرجع |
|---|---|
| access 15 دقيقة؛ refresh 30 يوماً ويُدوَّر؛ إعادة استعمال رمز قديم تلغي **كل** جلسات المستخدم (لذلك single-flight إلزامي، وبين التبويبات أيضاً) | `M/identity/auth/token.service.ts:21`، `auth.service.ts:211` |
| الـ OTP: ‏5 دقائق؛ لا Endpoint لإعادة الإرسال، نعيد register/forgot | `auth.service.ts:71,318` |
| حدّ 5 محاولات للـ OTP يُحفظ داخل transaction تُلغى، فيبدو غير فعّال (للباك) | `auth.service.ts:119-124,375-380` |
| رمز OTP الخاطئ: `INVALID_OTP` في التسجيل والاستعادة، و`OTP_INVALID` في تغيير الرقم | `auth.service.ts:466`، `M/identity/account/account.service.ts:210` |
| تغيير كلمة المرور يلغي كل refresh tokens، بما فيها الجلسة الحالية | `account.service.ts:204` |
| العناوين: الحد 5 ← 409 `ADDRESS_LIMIT_REACHED`؛ تعديل عنوان مستخدم بطلب يعيد **id جديداً** | `addresses.service.ts:50,123` |

## 3. الـ Checkout والطلبات

| الملاحظة | المرجع |
|---|---|
| `preview` يعيد مشاكل السلة ضمن `details`، والعنوان غير الموجود 404 لا 422 | `M/orders/order-checkout.service.ts:43` |
| اختلاف السعر ← 409 `PRICE_CHANGED` مع `preview` جديد | `M/orders/orders.service.ts:171` |
| طريقة دفع معطلة أو غير إلكترونية عند اللزوم ← 422 | `orders.service.ts:291,303` |
| لا فلترة بالتاريخ ولا بالنوع في `GET /orders`: فقط `status_group`, `page`, `limit` (يطابق Swagger) | `M/orders/dto/list-my-orders.query.ts:11` |
| صفحة أكبر من `total_pages` ← `data: []` بلا خطأ | `orders.service.ts:80-83` |
| الإلغاء `pending` فقط ← غير ذلك 409 | `orders.service.ts:110` |
| `POST /payments`: الطلب `pending` + `unpaid` فقط؛ وجود عملية pending/succeeded ← 409 | `M/orders/order-payment.service.ts:22`، `M/payments/payment-flow.service.ts:58` |
| بلا مزود ← 503 `PAYMENT_PROVIDER_UNAVAILABLE`؛ المزود الوهمي يعيد `{mock:true}` وينجح فوراً. **لا `payment_url` في أي مسار** | `payment-flow.service.ts:43,72,78`، `M/payments/mock-payment-gateway.ts:13` |
| الإشعارات المولّدة: حالات الطلب، الرفض، الإلغاء، تفعيل الاشتراك فقط | `M/identity/notification-writer.service.ts:16-81` |

## 4. الجرد: Endpoints خاصتي

«جاهز» = الكود يستدعي الـ endpoint عبر العميل الموحد؛ والبيانات حقيقية أو MSW حسب `VITE_API_BASE_URL`. لا يوجد أي mock مكتوب داخل الشاشات.
الصلاحية: عام، أو عميل (Bearer).

| Method + path | الشاشة | Hook / service | الصلاحية | الآن |
|---|---|---|---|---|
| POST `/auth/register`، `/auth/register/verify-otp` | `/register` | `auth-api` | عام | جُرّب حقيقي سابقاً (OTP) |
| POST `/auth/login` | `/login` | `auth-api` | عام | جاهز |
| POST `/auth/refresh` | خلف الكواليس | `api-client` | عام | جاهز |
| POST `/auth/logout` | قائمة الحساب | `useAuth` | عميل | جاهز |
| POST `/auth/password/forgot`، `/verify-otp`، `/reset` | `/forgot-password` | `auth-api` | عام | جاهز |
| GET, PATCH `/me` | `/account` | `ProfilePage` + `accountApi` | عميل | جاهز |
| PUT `/me/password` | `/account` | `accountApi` | عميل | جاهز |
| POST `/me/phone/change-request`، `/verify-otp` | `/account` | `accountApi` | عميل | جاهز |
| GET, POST `/me/addresses`؛ PUT, DELETE `/{id}` | `/account/addresses`، Checkout | `shared/address/hooks` | عميل | جاهز |
| GET `/delivery-zones` | العناوين، Checkout | `shared/address/hooks` | عام | قُرئ حقيقي (200) |
| GET `/shipping-countries` | Checkout شحن | `useCountries` | عام | قُرئ حقيقي (200) |
| GET `/payment-methods` | Checkout | `checkout/hooks/queries` | عام | قُرئ حقيقي (200) |
| GET `/delivery/availability` | Checkout مجدول | `checkout/hooks/queries` | عام | جاهز |
| POST `/orders/preview`، `/orders` | `/cart` ← `/checkout` | `useCheckout` | عميل | جاهز |
| POST `/payments`، GET `/payments/{id}` | نتيجة Checkout | `usePlacedOrder` | عميل | جاهز (بلا redirect) |
| GET `/orders`، `/orders/{id}`؛ POST `/{id}/cancel`، `/{id}/reviews` | `/account/orders` | `orders/hooks/queries` | عميل | جاهز |
| GET `/me/notifications`، PATCH `/{id}` | `/notifications` + الجرس | `shared/notifications` | عميل | جاهز |
| GET `/subscriptions`، `/{id}`؛ POST `/{id}/cancellation-requests` | `/account/subscriptions` | `my-subscriptions/api` | عميل | جاهز |
| GET `/products/{id}` | صور الأصناف في الطلبات | `orders/hooks/queries` | عام | جاهز |

**شاشات/عناصر بلا Endpoint:** خيارات التغليف (س12)، صفحة العودة من الدفع (س7)، زر «تعليم الكل كمقروء» (بلا bulk: طلب لكل إشعار بالصفحة)، إعادة إرسال OTP (عبر register/forgot).

**Endpoints في Swagger بلا شاشة عندي:** GET `/me/addresses/{id}` (القائمة تكفي)، GET `/settings/public` (عامة، لـ A)، POST `/subscriptions` (شراء الخطة، A)، POST `/payments` للاشتراك (من شاشة A)، `/payments/webhook` (خادم لخادم).

## 5. الباك مقابل المرجع (أسئلة)

| # | التعارض | المرجع |
|---|---|---|
| ب1 | ✅ حُلّ (3.5.0). **هدية على الشحن:** Swagger (السطر 5353) والـ concept وFigma يسمحون؛ الباك يرفض `GIFT_NOT_ALLOWED` | `order-checkout.service.ts:437` |
| ب2 | ✅ حُلّ (3.5.0): `SCHEDULING_REQUIRED`. **صُنع بالطلب بلا موعد:** concept: الاختيار إلزامي؛ الباك يقبله ويعيّن أقرب موعد | `order-checkout.service.ts:121` |
| ب3 | جدولة منتج جاهز لا يسمح بالجدولة: الباك لا يرفضها | `order-checkout.service.ts:276` |
| ب4 | `prepare_start_date` دائماً null | `orders.service.ts:196`، `order-checkout.service.ts:372` |
| ب5 | `preferred_send_date` للشحن بلا تحقق (يقبل الماضي) | `M/orders/dto/checkout-request.dto.ts` |
| ب6 | لا `payment_url` ولا return URL، وعقد #8 يفترضها (Swagger: الشكل TBD) | `swagger.yaml:5234` |
| ب7 | دفع عالق pending لا يمكن إعادته (409)، ولا «ادفع الآن» في طلباتي | `payment-flow.service.ts:58` |
| ب8 | أنواع IDs رقمية بعكس Swagger: نطبّعها بـ `String()` عند المقارنة والمفاتيح | القسم 1 |
| ب9 | `OTP_INVALID` و`INVALID_OTP` لنفس الحالة | القسم 2 |
| ب10 | إلغاء طلب pending مدفوع لا يسترد المبلغ تلقائياً | `orders.service.ts:110-139` |
| ب11 | العنوان بمنطقة غير مفعّلة: 422 بلا `details`، فلا يمكن وضع الخطأ تحت الحقل إلا باستنتاج | `addresses.service.ts:161` |
| ب12 | لا إشعار «التسليمة قريبة» أو «انتهى الاشتراك» أو طلب دفع | `notification-writer.service.ts` |

## 6. سياسة الكاش المقترحة (بانتظار الموافقة)

| البيانات | staleTime | gcTime | متى تُحدَّث (invalidate) |
|---|---|---|---|
| zones، shipping-countries، payment-methods | 30 د | 60 د | خطأ 422 منطقة/دولة/طريقة دفع |
| availability | 1 د | 5 د | تغيّر السلة (بالمفتاح)، `SLOT_NOT_AVAILABLE` |
| `/me` | 5 د | 30 د | تعديل الملف أو الرقم (أو كتابة الرد مباشرة) |
| العناوين | 5 د | 30 د | إضافة/تعديل/حذف |
| قائمة الطلبات + أعداد التبويبات | 30 ث | 5 د | إنشاء/إلغاء طلب، تأكيد دفع، إشعار طلب جديد |
| تفاصيل الطلب | 15 ث | 5 د | إلغاء/تقييم هذا الطلب، دفع |
| حالة الدفع `/payments/{id}` | 0 (polling حتى حالة نهائية) | 5 د | — |
| معاينة السعر `orders/preview` | لا كاش (mutation) | — | قبل كل إرسال |
| عدد غير المقروء | 30 ث، `refetchInterval` ‏60 ث يتوقف بإخفاء التبويب | 5 د | تعليم كمقروء |
| قائمة الإشعارات | 0 عند فتح الجرس | 5 د | تعليم كمقروء |
| قائمة/تفاصيل الاشتراكات | 1 د | 5 د | طلب إلغاء |
| صورة المنتج بالطلب | 30 د | 60 د | — |
| **الكل** | — | — | خروج، فشل refresh، أو تغيّر المستخدم: `queryClient.clear()` |

GET: إعادة محاولة (حتى 2) للشبكة و5xx فقط؛ لا إعادة لـ 4xx ولا للـ mutations. السلة ليست كاش خادم (LocalStorage).
