# تقرير ربط Part B مع الباك

الفرع `feat/web-api-integration`، ‏2026-12-03، Swagger v3.4.0. ملاحظات الباك: `BACKEND_NOTES.md`. رسالة الباك: `BACKEND_MESSAGE.md`.

**شو اتجرّب فعلاً:**
- **حقيقي ✅:** اتصلنا بـ `localhost:3000` ونجح الرد.
- **mock ✅:** اتجرّب بمتصفح Chrome على MSW.
- **كود:** موصول والأنواع سليمة، ولم يُجرَّب على الباك الحقيقي (يحتاج تسجيل دخول بحساب).

## 1. الـ Endpoints

| Endpoint | الشاشة | الحالة |
|---|---|---|
| POST `/auth/register`، `/auth/register/verify-otp` | `/register` | حقيقي ✅ لإرسال الرمز (2026-12-02)، والتحقق mock ✅ |
| POST `/auth/login` | `/login` | mock ✅ |
| POST `/auth/refresh` | تلقائي عند 401 | mock ✅ (جلسة منتهية ← `/login?redirect=`) |
| POST `/auth/logout`، `/auth/password/*` | قائمة الحساب، `/forgot-password` | mock ✅ |
| GET/PATCH `/me`، PUT `/me/password`، POST `/me/phone/*` | `/account` | mock ✅ سابقاً؛ إعادة الدخول بعد تغيير الكلمة: كود |
| `/me/addresses` (GET/POST/PUT/DELETE) | العناوين، Checkout | mock ✅ سابقاً |
| GET `/delivery-zones`، `/shipping-countries`، `/payment-methods` | العناوين، Checkout | حقيقي ✅ (200) |
| GET `/delivery/availability` | موعد التسليم | حقيقي ✅ (200) |
| GET `/products/{id}` | «أضف إلى السلة»، صور الطلبات | حقيقي ✅ (إضافة منتج حقيقي للسلة نجحت) |
| POST `/orders/preview`، `/orders` | `/checkout` | mock ✅ (نقدي وشحن)؛ الحقيقي لم يُجرَّب |
| POST `/payments`، GET `/payments/{id}` | نافذة النجاح | mock ✅ سابقاً؛ معالجة 409: كود |
| GET `/orders` | `/account/orders` | mock ✅ (تبويب، صفحة، limit، رجوع). حقيقي: 401 بلا دخول كما هو متوقع |
| GET `/orders/{id}`، POST cancel، reviews | تفاصيل الطلب | mock ✅ سابقاً |
| GET/PATCH `/me/notifications` | الجرس، `/notifications` | mock ✅. حقيقي: 401 بلا دخول كما هو متوقع |
| `/subscriptions` (قائمة، تفاصيل، طلب إلغاء) | اشتراكاتي | mock ✅ سابقاً |

## 2. القرارات المطبَّقة (Farah، 2026-12-03)

| الموضوع | التطبيق |
|---|---|
| هدية على الشحن | حسب الباك: مخفية. ترجع بتغيير `GIFT_ALLOWED.shipping` في `checkout-request.ts` |
| موعد «يُحضَّر عند الطلب» | حسب الباك: اختياري، والمفتاح يبدأ مفعّلاً |
| التغليف | خيارات Figma الثلاثة، تُرسل نصاً في `wrapping_type` |
| الدفع | redirect إذا وُجد `gateway_action.payment_url`، وإلا متابعة الحالة. لا صفحة عودة بعد |
| «أضف إلى السلة» | موصولة: بطاقة المنتج، صفحة المنتج، الصندوق (3 قنوات)، المناسبات |
| قيود السلة | جدّة واحدة، نوع طلب واحد، الجدولة، القناة، التوفر. التعارض يسأل ولا يغيّر السلة وحده |
| QueryClient | ملف `App.tsx` لـ A لم يُمس: السياسات في `shared/api/query-config.ts` لكل query |

## 3. ما بقي على mock
- **صفحات A** (منتجات، جدّات، صندوق، مناسبات): ما زالت على MSW أو بيانات ثابتة بمعرّفات نصية (`warak-enab`). زر الإضافة يأخذ المنتج من بيانات A الوهمية **بالتطوير فقط** (`shared/cart/dev-mock-product.ts`). هذه المنتجات **لا يمكن طلبها من الباك الحقيقي** (رسالة «أحد منتجات السلة لم يعد متاحاً»).
- لطلب منتجات حقيقية الآن: `/cart?demo=regular|scheduled|shipping|event` (يقرأ من الباك الحقيقي)، أو صفحة المنتجات بعد ربط A.
- `onUnhandledRequest: bypass` غير موجود في MSW 3 (`setupWorker().start`)، فلم يُضف. الطلبات الحقيقية عبر `localhost:3000` لا يعترضها MSW أصلاً.

## 4. التعارضات المتبقية
كلها في `BACKEND_MESSAGE.md` (17 بنداً). ومع المتطلبات أيضاً: concept يطلب تسجيل الدخول قبل الإضافة للسلة، والقرار س14 (سلة زائر) هو المطبّق.

## 5. تعديلات على ملفات A (بموافقة Farah على ربط الأزرار)
`ProductCard.tsx`، `PurchasePanel.tsx`، `ProductDetailPage.tsx`، `BoxDetailPage.tsx`، `occasions/data.ts`، `OccasionsPage.tsx`. نافذة «سلة المناسبات» المؤقتة استُبدلت بالسلة الحقيقية. الأسطر معلّمة `Part B (E5)`.

## 6. تجربة يدوية

```powershell
$BASE_URL = "http://localhost:3000/api/v1"
```
```powershell
curl.exe "$BASE_URL/delivery-zones"
```
```powershell
curl.exe "$BASE_URL/delivery/availability?product_ids=1"
```
```powershell
curl.exe -H "Authorization: Bearer $TOKEN" "$BASE_URL/me"
```
```powershell
curl.exe -H "Authorization: Bearer $TOKEN" "$BASE_URL/orders?status_group=all&page=1&limit=3"
```
```powershell
curl.exe -H "Authorization: Bearer $TOKEN" "$BASE_URL/me/notifications?status=unread&page=1&limit=1"
```
`$TOKEN` = قيمة `access_token` من رد تسجيل دخولك. لا تُحفظ بأي ملف.
