# ملخص شغل Part B — الأساس + Auth (WB-01 → WB-03)

> ⚠️ **2026-12-02:** تغيّر التصميم (راجعي أعلى `figma-auth-report.md`): `OtpDialog` و`RecoveryLayout` حُذفا، وأُضيف `RegisterOtpStep` و`PasswordChangedDialog`. التجربة الآن على الباك المحلي عبر `.env.local`.

> الفرع: `feat/web-b-auth` (محلي، غير مدفوع) · آخر تحديث: 2026-12-01
> المراجع: `docs/concept.md` · `docs/api/swagger.yaml` (v3.3.0) · `docs/work-split.pdf` · `docs/figma-auth-report.md`

---

## 1. الطريقة اللي مشيت فيها

1. **قراءة المصادر بدون ما أقرأ الـ Swagger كامل:** ولّدت `docs/api/ENDPOINTS.md` (فهرس: method + path + tag + summary + رقم السطر) بالـ script `docs/api/gen-endpoints-index.py`، وبعدين قرأت تفاصيل كل endpoint وschema بالسطر بس.
2. **الـ Types من الـ Swagger مباشرة:** `npm run gen:api-types` (مكتبة `openapi-typescript` المثبتة أصلاً) بتولّد `src/shared/types/api/schema.d.ts`. هاد الملف ما بينعدّل باليد. فوقه ملف `index.ts` فيه أسماء جاهزة (`User`، `AuthResponse`، `Order`، `Product`…).
3. **الطبقات:** `Page → Feature hook → API service → shared API client → Backend`. الصفحات ما بتعرف شي عن axios أو الـ URLs.
4. **الـ Mock:** MSW (موجود عند A) بنفس شكل ردود الـ Swagger حرفياً، فلما يجي الباك الحقيقي ما بيتغيّر شي بالكود.
5. **التصميم:** من Figma (قراءة فقط) — القيم من لوحة Properties (Dev Mode مقفول)، والتقرير بـ `docs/figma-auth-report.md`.
6. **قبل كل تعديل بملف A:** عرضته عليكي (E1–E4) وكلها **إضافة أسطر** بس.

---

## 2. الملفات — وشو دور كل واحد

### أ. الأساس المشترك `src/shared/` (عقود #1 و#2 مع A)

| الملف | الدور |
|---|---|
| `types/api/schema.d.ts` | **مولَّد** من الـ Swagger v3.3.0 — لا يُعدَّل |
| `types/api/index.ts` | أسماء مختصرة للـ Types (User، AuthResponse، Order، Address، Product…) |
| `api/env.ts` | `VITE_API_BASE_URL` (افتراضي `/api/v1`) و`VITE_API_MOCKING` |
| `api/api-client.ts` | axios واحد: يحط `Bearer token`، ولما يرجع 401 بيعمل `POST /auth/refresh` مرة وحدة ويعيد الطلب؛ إذا فشل التجديد بينهي الجلسة. `apiRequest<T>()` و`PaginatedResponse<T>` |
| `api/api-error.ts` | `ApiError` من `ErrorResponse`: `code`، `message` (عربي من الباك)، `fieldErrors` (422)، `retryAfterSeconds` (429) |
| `auth/auth-api.ts` | استدعاءات كل endpoints الـ Auth + `GET /me` |
| `auth/auth-store.ts` | الجلسة (user + access/refresh tokens) محفوظة بـ localStorage (`mouneh.auth`)، وبتربط نفسها بالـ client |
| `auth/useAuth.ts` | **عقد #2:** `user`، `isLoggedIn`، `requireLogin()`، `login`، `logout`، `startSession` |
| `auth/auth-redirect.ts` | روابط `/login?redirect=…` والرجوع الآمن لنفس الصفحة |
| `cart/cart-types.ts`، `cart-rules.ts` | قواعد منع الخلط: نوع طلب واحد، جدة وحدة، المنتج مسموح لنوع الطلب (`channels`)، منع خلط «يُحضَّر عند الطلب» مع «لا يسمح بالجدولة» |
| `cart/cart-store.ts` | سلة لكل مالك (`guest` أو رقم المستخدم) بـ localStorage (`mouneh.carts`)، ودمج سلة الزائر بعد الدخول |
| `cart/useCart.ts` | **عقد #1:** `addItem(product, {orderType, quantity})`، `cartCount`، `canAdd`، `replaceWith`، `setQuantity`، `removeItem`، `clear`، `scheduling`، `subtotal` (عرض فقط) |
| `styles/b-tokens.css` | ألوان Figma اللي ما إلها توكن عند A (كمتغيرات CSS، الـ hex هون بس) |

### ب. ميزة الـ Auth `src/features/auth/`

| الملف | الدور |
|---|---|
| `pages/LoginPage.tsx` | `/login` |
| `pages/RegisterPage.tsx` | `/register` (النسخة الفاتحة) + popup الـ OTP |
| `pages/ForgotPasswordPage.tsx` | `/forgot-password` — 4 خطوات |
| `components/AuthShell.tsx` | البطاقة بنصّين: الفورم + اللوحة الخمرية (النقشة `bg.png` + الشعار) |
| `components/RecoveryLayout.tsx` | صفحة الاستعادة + البطاقة الصغيرة بالنص |
| `components/fields.tsx` | `AuthField`، `TextInput`، `PasswordInput` (العين)، `PhoneInput` (علم + `+963`) |
| `components/feedback.tsx` | `SubmitButton` (مع loading)، `FormAlert` (صندوق الخطأ الوردي) |
| `components/OtpCodeInput.tsx` | الخانات الـ 6 (مشتركة بين التسجيل والاستعادة) |
| `components/OtpDialog.tsx` | popup «أدخل رمز التحقق» |
| `hooks/useLoginForm.ts` | الفورم + الدخول + الرجوع للصفحة المحفوظة |
| `hooks/useRegisterFlow.ts` | التسجيل → OTP → إنشاء الجلسة → الرجوع |
| `hooks/useForgotPasswordFlow.ts` | الهاتف → الرمز → كلمة المرور → النجاح |
| `hooks/useCountdown.ts` | عدّاد إعادة الإرسال (45 ث) |
| `schemas.ts` | تحقق Zod بنفس حدود الـ Swagger (الاسم 1–100، كلمة المرور 8–128، OTP 6 أرقام) |
| `lib/phone.ts` | تحويل الرقم لـ `+963XXXXXXXXX` (بيشيل الصفر الأول) |
| `lib/form-errors.ts` | توزيع أخطاء 422 على الحقول، والباقي رسالة عامة |
| `labels.ts` | كل النصوص العربية (منسوخة من Figma) |
| `mocks/handlers.ts`، `mocks/auth-mock-db.ts` | MSW لكل endpoints الـ Auth + بيانات التجربة |

### ج. تعديلات على ملفات A (كلها إضافة أسطر — بموافقتك)

| # | الملف | التعديل |
|---|---|---|
| E1 | `package.json` | script `gen:api-types` |
| E2 | `src/main.tsx` | شرط: `VITE_API_MOCKING=false` بيطفي MSW |
| E3 | `src/mocks/handlers.ts` | سطر import + سطر `...authHandlers` |
| E4 | `src/app/router.tsx` | 3 مسارات (`/login`، `/register`، `/forgot-password`) **خارج** `MainLayout` — بدون Header/Footer متل Figma |

ملفات جديدة تانية: `.env.example`، `public/images/flag-syria.svg`، والتوثيق (`IMPLEMENTATION_PLAN.md`، `CLAUDE.md`، `docs/*`).

---

## 3. هل كل APIs الـ Auth مربوطة؟

| Endpoint | مربوط بالكود؟ | وين | MSW؟ |
|---|---|---|---|
| `POST /auth/register` | ✅ | التسجيل + «إعادة إرسال الرمز» | ✅ |
| `POST /auth/register/verify-otp` | ✅ | popup الـ OTP | ✅ |
| `POST /auth/login` | ✅ | صفحة الدخول | ✅ |
| `POST /auth/refresh` | ✅ | تلقائي بالـ client عند 401 | ✅ |
| `POST /auth/logout` | ✅ بالكود (`useAuth().logout`) | **ما في زر بعد** — بيجي بقائمة الحساب (WB-07) | ✅ |
| `POST /auth/password/forgot` | ✅ | الاستعادة خطوة 1 + إعادة الإرسال | ✅ |
| `POST /auth/password/verify-otp` | ✅ | الاستعادة خطوة 2 | ✅ |
| `POST /auth/password/reset` | ✅ | الاستعادة خطوة 3 | ✅ |
| `GET /me` | ✅ بالكود (`authApi.getMe`) | غير مستخدم بعد (لصفحة حسابي WB-08) | ✅ |

**خارج الـ Auth (حسابي، WB-08):** `PATCH /me`، `PUT /me/password`، `POST /me/phone/change-request`، `POST /me/phone/verify-otp` — لسا ما انربطوا.

**مهم:** كل شي مجرَّب على **الـ mock بس**. ما في باك حقيقي جرّبت عليه بعد.

---

## 4. كيف تجربيهم

### بالـ mock (الوضع الافتراضي)
```powershell
cd D:\mouneh\web; npm run dev
```
افتحي بـ **Chrome** (متصفح Claude المدمج ما بيشغّل الـ Service Worker تبع MSW فالموقع بيطلع فاضي فيه):

| الصفحة | الرابط |
|---|---|
| الدخول | `http://localhost:5173/login` |
| التسجيل | `http://localhost:5173/register` |
| الاستعادة | `http://localhost:5173/forgot-password` |
| رجوع بعد الدخول | `http://localhost:5173/login?redirect=/products` |

**بيانات التجربة (mock):**
- حساب موجود: `0996887994` / `password123`
- رمز OTP دايماً: `123456`
- رقم بيرجّع 429 (محاولات كثيرة): `0900000429`
- أي رقم جديد بينفع للتسجيل؛ `0996887994` بالتسجيل بيرجّع 409 (مسجّل مسبقاً)

**شو تجربي:**
1. دخول بحقول فاضية → «هذا الحقل مطلوب».
2. كلمة مرور غلط → صندوق «رقم الهاتف أو كلمة المرور غير صحيحة».
3. دخول صح → بيرجع للرئيسية (أو لصفحة `redirect`).
4. تسجيل بكلمتي مرور مختلفتين → «كلمتا المرور غير متطابقتين».
5. تسجيل صح → popup → رمز غلط (خطأ) → `123456` → الحساب انعمل.
6. الاستعادة → الرمز → كلمة مرور جديدة → «تسجيل الدخول» بالكلمة الجديدة.

**تشوفي الجلسة:** DevTools → Application → Local Storage → `mouneh.auth` (وللخروج امسحيه — زر الخروج بيجي مع قائمة الحساب).
**ملاحظة:** بيانات الـ mock بترجع لأولها مع كل refresh كامل.

### بالباك الحقيقي (لما يجهز)
اعملي `web/.env.local`:
```
VITE_API_MOCKING=false
VITE_API_BASE_URL=https://<عنوان الباك>/api/v1
```
وأعيدي تشغيل `npm run dev`. إذا الباك على دومين تاني بيلزم CORS من عنده، أو proxy بـ `vite.config.ts` (ملف A).

---

## 5. قرارات مأخوذة وأشياء ناقصة

**قرارات:** سلة الزائر (س14) · الدفع الناجح → `confirmed` · Sign up الفاتح · الموافقة على الشروط بالضغط على «إنشاء حساب» (ف1) · الهاتف `+963` بدون صفر (ف2) · إعادة الإرسال = إعادة الطلب (ف3) · حقل كلمة مرور واحد بالاستعادة (ف11) · صفحات الـ Auth بدون Header/Footer (ف12).

**ناقص:**
- الشعار العمودي (الجدة فوق «مونة») مش موجود بالـ repo — مستخدم الأفقي مؤقتاً.
- لون الخلفية ورا الـ popup أفتح من Figma (من Dialog تبع A).
- رابط الشروط `/terms` مؤقت لحد ما A تعمل الصفحات الثابتة.
- عرض الموبايل ما انفحص؛ والتصميم Desktop بس.
- ما في طريق للرجوع للرئيسية من صفحات الـ Auth (Figma ما فيها) — إذا بدك الشعار يصير رابط للرئيسية خبريني.
- E7 (نقل `b-tokens.css` لـ `index.css`) بانتظار موافقة A.
- أسئلة مفتوحة: `docs/figma-auth-report.md` §6 و`IMPLEMENTATION_PLAN.md` §12.
