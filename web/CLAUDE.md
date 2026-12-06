اقرأ IMPLEMENTATION_PLAN.md أولاً

# CLAUDE.md — مونة الجدّات · الموقع Part B (`web/`)

## النطاق
- عملي في `web/` = **Part B**: Auth، حسابي (ملف + عناوين)، السلة، Checkout، طلباتي، الإشعارات، HeaderActions، و`useAuth`/`useCart`/الـ API client (عقود #1 #2).
- **ملك A (لا تعدّل):** Foundation، Layout، Header/Footer، ProductCard، الرئيسية، المنتجات، الجدّات، الصناديق، كتالوجات الشحن والمناسبات، الاشتراكات، التقييمات، الصفحات الثابتة. **قبل أي تعديل في ملف A: اعرضه على Farah (ماذا ولماذا) وانتظر الموافقة، وفقط ما يحتاجه B فعلاً.** القائمة في الخطة §2.4.
- تقسيم العمل: `docs/work-split.pdf`. العقود (#1 `useCart().addItem`/`cartCount`، #2 `useAuth()` `user`/`isLoggedIn`/`requireLogin()`، #3 HeaderActions slot، #8 الدفع، #9 Order، #10 PackagingOption) في الخطة §9.
- **الدفع:** الدفع الناجح يحوّل الطلب تلقائياً إلى `confirmed`/`paid` (نتبع الـ Swagger، قرار 2026-12-01).
- `admin/` مشروع آخر — لا تلمسه من هنا.

## المصادر
- `docs/concept.md` — المتطلبات (الفهرس في الخطة §6.0؛ اقرأ القسم المطلوب فقط).
- `docs/api/swagger.yaml` (v3.6.0، **المرجع الوحيد**؛ `docs/swagger.yaml` v3.0.0 قديم لـ A — تجاهله) — لا تقرأه كاملاً ولا تعدّله. ابدأ بـ `docs/api/ENDPOINTS.md` (مولَّد: `python -I docs/api/gen-endpoints-index.py`) ثم `sed -n 'L,+60p'`.
- `docs/reference-admin/` — قالب طريقة العمل فقط.
- **Figma هو التصميم المرجعي:** نفّذه كما هو. **ملف Figma قراءة فقط** — لا تحرير، لا كتابة، لا سحب، لا حذف، لا تعليق، لا تغيير متغيرات.
- الأولوية: concept > تقسيم العمل > Swagger > Figma > الخطة. **التعارض لا يُحل ذاتياً:** يُكتب في §12 ويُرفع لـ Farah.

## طريقة العمل
- مهمة واحدة. خطة 3–6 أسطر (الهدف، الملفات، Endpoints، التحقق) ثم انتظار الموافقة. تغييرات محددة فقط.
- لا تخترع حقلاً أو Endpoint غير موجود في الـ Swagger أو Figma. لا مكتبة جديدة بدون موافقة Farah.
- بعد كل مهمة: tsc + lint + build، تحديث حالة المهمة وسجل التقدم في الخطة.

## Git
- كل ميزة بفرع من `main`: `feat/web-b-<feature>`. commits صغيرة محلياً.
- ممنوع: commit/push على `main`، force push، merge، push للفرع أو PR بدون طلب صريح.
- اترك `.claude/` و`package-lock.json` في جذر الـ repo كما هي.

## الكود
- `Page → Feature hook → Feature API service → shared API client`. لا axios في Components، ممنوع الاستيراد بين Features؛ المشترك في `src/shared/`.
- API: Bearer JWT + refresh، القوائم `{data, meta}`، الأخطاء `ErrorResponse` (`error.code/message/details[]`)، الـ IDs نصوص، base URL من env. الصلاحيات والحقول من الـ Swagger.
- Types مولّدة بـ `npm run gen:api-types` إلى `src/shared/types/api/schema.d.ts` — **لا تعدّله يدوياً**.
- Mock: MSW بمفتاح env؛ handlers B في `src/features/<feature>/mocks/` بشكل الـ Swagger، تُجمَّع في `src/mocks/handlers.ts` بسطر.
- المكتبات المعتمدة (مثبتة): TanStack Query، React Hook Form + Zod، Zustand، axios، shadcn (`radix-nova`)، `input-otp`، sonner، lucide-react.

## الواجهة
- عربي فقط، RTL. **خصائص منطقية فقط** (`ms/me/ps/pe/start/end/text-start/text-end`)؛ ممنوع `ml/mr/pl/pr/left/right`.
- ألوان وخطوط من توكنات `src/index.css` (`brand-*` وتوكنات shadcn) — لا hex ثابتة.
- نصوص UI في `labels.ts` لكل Feature؛ أسماء الكود إنجليزية.
- حالات loading/error/validation (422 تحت الحقل، 409 رسالة عامة، 429 وقت الانتظار) كما في Figma.

## Header Comment (إلزامي)
فوق كل Component/Hook/Page/Service/ملف api/store (صيغة الخطة §13). **يُحدَّث عند كل تعديل، واقرأه بدل قراءة الكود.**

## الحالة
- **الفرع:** `feat/web-api-integration` (فوق `feat/web-b-account-orders`).
- **آخر مهمة:** WB-01 ✅ (2026-12-01): `src/shared/{api,types/api,auth,cart}`. استورد من `@/shared/api`، `@/shared/auth`، `@/shared/cart`، `@/shared/types/api`.
- **سلة الزائر (س14):** الإضافة بلا حساب؛ الدخول عند Checkout؛ `requireLogin()` للاشتراك والـ Checkout فقط.
- **WB-02 ✅:** `src/features/auth/` — مكونات الفورم المشتركة في `components/fields.tsx`، و`SubmitButton/FormAlert` في `shared/ui/feedback.tsx`. ألوان Figma الناقصة كمتغيرات في `src/shared/styles/b-tokens.css` (`bg-(--b-surface)`…). بيانات الـ mock للتجربة في رأس `features/auth/mocks/auth-mock-db.ts`.
- **تحديث 2026-12-02:** التصميم الجديد للـ Auth أعلى `docs/figma-auth-report.md`؛ الباك المحلي عبر `.env.local` (`VITE_API_BASE_URL=http://localhost:3000/api/v1`، MSW يبقى لصفحات A)؛ ملاحظات الباك `docs/backend-auth-findings.md`. رسائل الأخطاء دائماً عبر `userMessage` (الباك يرسل 422 بالإنجليزية).
- **WB-03 ✅:** `/forgot-password` (4 خطوات). Auth كاملة (4 نقاط).
- **2026-12-03 ✅:** `/cart` و`/checkout` (عادي/مجدول/شحن/مناسبة، نوع الطلب من السلة) و`HeaderActions`. المشترك: `shared/ui/{form,feedback,Popup,SummaryCard}`، `shared/lib/{format,phone}`، `shared/auth/RequireAuth`. مفاتيح تجربة الـ mock في رأس `features/checkout/mocks/handlers.ts`؛ ملء السلة للتطوير: `/cart?demo=regular|scheduled|shipping|event`. الأسئلة ك1–ك11 في الخطة §12.
- **2026-12-03 ✅:** `/account` (ملف، عناوين، طلباتي، تفاصيل، اشتراكاتي) و`/notifications` (صفحة مستقلة من الهيدر). المشترك: `shared/address`، `shared/notifications`، `shared/ui/{IconDialog,QueryGate,Notice,OtpCodeInput}`. طلبات الـ mock وأرقامها في رأس `features/orders/mocks/handlers.ts` (`localStorage mouneh.mock.live=1` يحرّك الطلب 10250 لمشاهدة التتبع).
- **ربط الباك (2026-12-03):** سياسات الكاش `shared/api/query-config.ts` والمفاتيح `query-keys.ts`؛ `useSessionCache` يمسح الكاش عند تغيّر المستخدم؛ التقارير `docs/{BACKEND_NOTES,API_INTEGRATION_REPORT,TEST_SCENARIOS,PERFORMANCE_STORIES,BACKEND_MESSAGE}.md`.
- **أضف إلى السلة:** أزرار A تستدعي `useAddToCart().add(id)`؛ الرسائل والتعارض في `CartFeedback` (داخل HeaderActions). منتجات A الوهمية عبر `dev-mock-product.ts` بالتطوير فقط.
- **2026-12-03 (Swagger 3.5.0، `feat/web-account-figma-update`):** تفاصيل الاشتراك ونوافذ (تسجيل الخروج، طلب إلغاء الاشتراك، نجاح الإرسال) حسب Figma؛ هدية الشحن مسموحة؛ الموعد إلزامي مع «يُحضَّر عند الطلب»؛ الدفع mock و`payment_url` = null بلا صفحة عودة. بيانات الـ mock صارت في `src/mocks/*` (A).
- **2026-12-05 (Realtime):** سوكيت الإشعارات (`/notifications`) وحالة الطلب (`/orders`) حسب `docs/api/REALTIME.md` بمكتبة `socket.io-client` (موافقة فرح). الكود `shared/realtime/` + `useOrderLive`؛ مطفأ مع MSW أو `VITE_REALTIME=false`، والـ polling احتياط. نداءات `/me/notifications` للعميل فقط.
- **2026-12-06 (عقد 3.6.0، المدن المتتالية):** المدينة ← المنطقة (`shared/address/CityZoneFields`) بالعنوان والمناسبة، البلد ← المدينة بالشحن، هدية الطلب العادي تاخد منطقة عنوان الخطوة الأولى، وأول نص العنوان ثابت (`PrefixedField` + `withPlace`). الطلب يُبنى حقلاً حقلاً (الباك يرفض أي حقل زائد).
- **التالي:** باقي ردود الباك، ثم قرارات ك1–ك11 وط1–ط6 (الخطة §12)، ثم التجربة على الباك الحقيقي.
- **التجربة:** MSW لا يعمل في متصفح Claude المدمج (Service Worker) — جرّب في Chrome على `localhost:5173`.
- **lint:** 3 أخطاء قائمة في `components/ui` (ملفات A) — ليست من B.
