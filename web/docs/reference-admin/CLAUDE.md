اقرأ IMPLEMENTATION_PLAN.md أولاً

# CLAUDE.md — مونة الجدّات · Dashboard Part B

مرجع سريع لبداية كل جلسة. التفاصيل في الملفات المرجعية أدناه.

## المشروع
- **نطاق العمل الحالي: مجلد `admin/` فقط.** مجلد `web/` (الموقع) خارج النطاق: لا تعديل ولا تثبيت ولا أوامر فيه.
- لوحة إدارة واحدة لمنصة «مونة الجدّات» تدعم Admin وSuper Admin (الفرق في Sidebar/Routes/Permissions/Actions فقط).
- Frontend فقط حالياً: نبني Types وAPI Contracts وAPI Services وUI جاهزة للربط مع Backend حقيقي.
- الجدّات بلا حسابات Dashboard.

## ملفات التوثيق
- `IMPLEMENTATION_PLAN.md` — الخطة، القواعد، المهام وحالتها، القرارات المحسومة (§15).
- `docs/concept.md` — التصور الكامل. اقرأ الأقسام المرتبطة بالمهمة فقط (§9 توصيل/شحن، §10 حالات الطلب، §11 لوحة الإدارة، §12 Super Admin، §16 الحقول المحورية).
- `docs/PROGRESS.md` — سجل تفصيلي لكل مهمة.
- **`docs/api/swagger.yaml` مرجع الـ API:** لا تخمّن Endpoint أو حقلاً غير موجود فيه، ولا تعدّله. لا تقرأه كاملاً: ابدأ بـ `docs/api/ENDPOINTS.md` (مولَّد: `python -I docs/api/gen-endpoints-index.py`) ثم اقرأ السطر المطلوب فقط.
- **التعارض** بين concept/التقسيم/Swagger/الخطة لا يُحل ذاتياً: يُكتب في §12 من الخطة ويُرفع لـ Farah.
- بعد كل مهمة: PROGRESS.md ← حالة المهمة في الخطة ← CLAUDE.md (فقط إن تغيّر سياق دائم). عدّل الأجزاء المطلوبة فقط.

## مسؤوليات Part B
Foundation (Layout, Sidebar, routing, permissions, shared components, api-client)، Auth، الرئيسية، الطلبات (جدول موحد + عروض كفلاتر + تفاصيل + إجراءات + ملخص الجدة + الشحنة)، Super Admin (المدراء + الصلاحيات + السجل)، العملاء، التصنيفات والمواسم، الصناديق + التغليف + الرسائل الصوتية/QR (تقسيم 2026-11-28).
**Part A (لا تعدّل ولا تنسخ):** Products، Grandmas، Subscriptions، Reports، Reviews، Static pages. محذوف من النطاق: إعدادات النظام/الدفع/العمولة/التوصيل والشحن.

## التقنيات المعتمدة (المثبتة فعلياً)
- React 19، TypeScript 6، Vite 8 (port 5174)، Tailwind v4، shadcn/ui 4 (style `radix-vega`)، radix-ui، lucide-react، `cn` (عبر `@/lib/utils`). الخط: Cairo Variable مستضاف ذاتياً (`@fontsource-variable/cairo`).
- React Router 7 (`react-router-dom`)، TanStack Table 9، Zod 4، axios (أساس Shared API Client).
- **غير معتمدة بعد:** TanStack Query، React Hook Form، date-fns، react-day-picker. لا تضف أي مكتبة دون موافقة Farah.
- لا تعدّل إعدادات TS/ESLint/Vite/Build دون موافقة.
- `openapi-typescript` (dev، 2026-11-29، مع `overrides` لـ TS 6): Types الـ API مولّدة في `src/shared/types/api/schema.d.ts` (لا تعدّله؛ استورد من `@/shared/types/api`).
- Scripts: `npm run dev` / `build` / `lint` / `gen:api-types`. Type check: `npx tsc -p tsconfig.app.json --noEmit`. لا يوجد سكربت اختبارات.

## البنية
- `src/components/ui/` — مكونات shadcn (تبقى مكانها). إضافة مكون: `npx shadcn@latest add <name>` فقط. لا تعديل يدوي إلا Theme Tokens.
- `src/components/` — ملفات Dashboard Block وLogin Block (تُكيَّف ولا يعاد بناؤها، ولا تُحذف Sidebar).
- **تسجيل المسارات:** أقسام B في `src/app/router/routes/part-b-routes.tsx`، وأقسام A في `part-a-routes.tsx` (**ملك A** — C3، لا تعدّل مدخلاتها؛ استثناء 2026-11-29: أُزيلت customers/categories/boxes بعد نقلها لـ B). استخدم `sectionRoute(getSidebarItem(ROUTES.x), children)` و`pendingRoute` من `route-helpers.tsx`؛ الصفحة الجديدة تستبدل الـ placeholder. روابط: `orderDetailsPath(id)`، `customerOrdersPath(id)`.
- Router: Data Router (`createBrowserRouter`) في `src/app/router/router.tsx`. المسارات في `ROUTES` (`paths.ts`). عنوان الصفحة عبر `handle: { title }` ويقرؤه `SiteHeader`. كل صفحات الداشبورد أبناء `DashboardLayout` (`src/app/layouts/`).
- التنقل: `src/app/config/sidebar-config.ts` (9 أقسام حسب concept §13 + عنصران فرعيان تحت «المنتجات»: الصناديق `/admin/products/boxes` والتصنيفات والمواسم `/admin/products/categories-seasons`؛ المدراء والسجل `visibility: super_admin`). العناصر الفرعية عبر `children` وتُسجَّل بـ `sectionRoute(getSidebarItem(...))`. نصوص الـ Shell في `src/app/labels.ts`.
- الصلاحيات: الـ 26 مفتاحاً الرسمية (enum الـ Swagger) في 7 أقسام — `src/app/config/permissions-config.ts` (+ `IMPLIED_VIEW_PERMISSION`)، التسميات `permissions-labels.ts`، الكتالوج `permission-catalog.ts`. استخدم ثوابت `PERMISSIONS` دائماً. المنطق في `src/shared/lib/permissions/access.ts`، والـ Hook `usePermission` (`can`, `canAccess`, `isSuperAdmin`). Super Admin وصول كامل. `HomeGate` يحوّل من لا يملك أي مفتاح `dashboard.*`.
- **المدراء والسجل:** `src/features/admins/` (+ `activity-log/`)، لـ `super_admin` فقط (لا تفويض، لا حذف). `PermissionPicker` يمنح صلاحية العرض تلقائياً مع التعديل.
- Guards في `src/app/router/guards/` موصولة: `RequireAuth` يحيط بالـ Layout، وكل قسم من `sidebar-config` له `RequirePermission` (403 في مكانها). الـ Sidebar يُصفّى بالصلاحيات دائماً.
- **Auth:** `AuthProvider` في `src/app/providers/`، `useAuth()` في `src/shared/hooks/`، الـ Service في `src/features/auth/api/` (`POST /auth/login` بالهاتف، استعادة بالـ refresh token، ثم `GET /me` للصلاحيات؛ يُعاد قراءته بعد أي 403 عبر `setForbiddenHandler`).
- **الطلبات:** Types خام من الـ Swagger في `types/order-api.types.ts` → `api/order-mappers.ts` → نماذج `types/order.types.ts`. الإجراءات من `lib/status-flow.ts` عبر `OrderActionsBar` + `useOrderActions` + `OrderFormDialogs`. العروض الأربعة فلاتر في `lib/quick-views.ts` على `/admin/orders`. ملخص الجدة `lib/grandma-summary.ts`.
- **عرض الطلبات المشترك:** أنواع/حالات الطلب وتسمياتها وشاراتها في `src/shared/order-display/` (استخدمها أي Feature تعرض طلبات). منطق الطلبات في `features/orders` فقط.
- **العملاء والتصنيفات:** `src/features/customers/` (قائمة + ملف بأقسام حسب الصلاحية) و`src/features/taxonomy/` (عنصر فرعي تحت «المنتجات»). الروابط: `customerDetailsPath`، `customerOrdersPath`، `customerSubscriptionsPath`.
- **الصناديق والرسائل الصوتية:** `src/features/boxes/` (عنصر فرعي تحت «المنتجات»): قائمة + `BoxFormDialog` (حقول المنتج مؤقتاً حتى C8؛ الشحن يحترم `Category.allows_shipping` والمحتويات) + الصور + تبويب التسجيلات الصوتية للجدة (رفع عبر `FileUploadButton`). **لا QR في الداشبورد** (قرار 2026-12-01): لا ربط رسالة بصندوق ولا رمز. **المدراء والسجل** بشكل الـ Swagger (`/super-admin/*`، المفاتيح ← ids عبر `usePermissionCatalog`).
- **نماذج:** `shared/components/form-dialog/FormDialog.tsx` (إضافة/تعديل، يُركّب فقط عند الفتح، يعرض خطأ الـ API ويبقى مفتوحاً).
- **قراءة البيانات:** Feature hook يستخدم `useApiQuery(key, fetcher, { keepPreviousData? })` من `src/shared/hooks/` (لا TanStack Query). التواريخ عبر `src/shared/lib/format/date.ts` والمبالغ `format/number.ts`. مثال كامل: `src/features/orders/` (transport خام ← mapper ← نموذج؛ حالة الجدول في الـ URL `useOrdersQueryParams`).
- **الـ Service:** transport خام (HTTP أو preview بنفس شكل الـ Swagger) + تحويل إلى نماذج الـ Feature؛ المكونات لا ترى الـ response الخام.
- **API:** كل الطلبات عبر `apiRequest<T>()` في `src/shared/lib/api/api-client.ts` (Bearer + refresh + `startSession`/`endSession`؛ التوكنات في `token-store.ts`)، والأخطاء `ApiError` (`api-error.ts`: `code`، `fieldErrors`). القوائم `PaginatedResponse<T> = {data, meta}`. Base URL من `VITE_API_BASE_URL`؛ بدونه: `not_configured`.
- المسار بلا صفحة داخل `/admin` يعرض `UnderConstructionPage`.
- **المكونات المشتركة (`src/shared/components/`) — استخدمها ولا تكررها:** `data-table/` (`DataTable` + `createDataTableColumnHelper<T>()` + `DataTableColumnHeader` + `DataTableRowActions`؛ الترتيب والترقيم server-side: `page` من 1 و`pageSize` و`total`)، `status-badge/` (`label` + `tone`؛ ربط الحالات بالـ tone داخل الـ Feature)، `confirm-dialog/` (سبب اختياري/إلزامي، يُغلق بعد نجاح `onConfirm` فقط)، `form-fields/` (Text/Number/Textarea/Date/Select/Switch)، `loading-state/`، `error-state/`، `empty-state/`. نصوصها الافتراضية في `src/shared/labels.ts`.
- **Types:** مولّدة من الـ Swagger (`@/shared/types/api`) + نماذج كل Feature في `src/features/<feature>/types/`. `docs/api-contracts/` أرشيف مُستبدَل.
- `src/app/` (layouts, router, providers, config) · `src/shared/` (components, hooks, lib/api, types) · `src/features/<feature>/` (pages, components, api, hooks, types, labels.ts).
- المصدر المرجعي لـ shadcn: https://github.com/shadcn-ui/ui

## قواعد Architecture
- `Page → Feature Hook → Feature API Service → Shared API Client → Backend`. لا fetch/axios داخل Components، ولا URLs داخل Pages.
- ممنوع الاستيراد بين Features؛ المشترك في `shared/`. Orders views داخل `features/orders/views/`.
- Backend مصدر الحقيقة: الصلاحيات، الحالات، الانتقالات، الأسعار، الرسوم، can_cancel، payment_deadline، العمولة.
- `status` منفصل عن `payment_status`. `order_type` = regular | shipping | event فقط؛ Scheduled وGift أعلام منفصلة.
- **قرارات Farah (2026-11-30):** نجاح الدفع الإلكتروني يؤكد الطلب تلقائياً (نتبع الباك، B7) — «قبول» للطلب النقدي `pending` فقط. لا ساعات استقبال للجدة (B14).
- الصلاحيات على 3 طبقات: Sidebar، Route Guard، Actions — بنفس مفاتيح `PERMISSIONS`.
- Header Comment إنجليزي لكل Component/Hook/Page/Service (§18).
- نصوص UI عربية في `labels.ts` لكل Feature؛ أسماء الكود إنجليزية.

## No Mock Data (إلزامي)
لا Mock Data، لا MSW، لا Fake Responses، لا سجلات تجريبية داخل المكونات، لا مجلدات mocks/handlers. عند غياب API: Loading/Empty/Error حقيقية.
**استثناءات مؤقتة معتمدة (2026-11-28)، كلاهما في `npm run dev` فقط ومحذوفان من الـ Build ويُزالان عند ربط الـ Backend:**
1. Dev Preview Session — `src/app/providers/dev-preview-session.ts` عبر `VITE_DEV_PREVIEW_ROLE`/`VITE_DEV_PREVIEW_PERMISSIONS`.
2. Preview Data — `src/preview/` (README) عبر `VITE_PREVIEW_DATA=true`: **بيانات للعرض فقط، لا MSW** (قرار Farah 2026-11-30). البيانات بشكل الـ Swagger الخام (Types مولّدة) وتمر بنفس الـ mapping. كل Feature API Service فيه سطر تبديل واحد `const transport = PREVIEW_DATA_ENABLED ? xPreviewTransport : xHttpTransport` (`TODO: Replace with real API integration`)؛ نقاط التبديل السبع في README. **لا تضع بيانات في المكونات**؛ أي Service جديد يحتاج معاينة يضيف `sources/x.preview.ts` بنفس الـ transport.
ملاحظة: `section-cards` و`chart-area-interactive` و`nav-documents` و`nav-secondary` غير معروضة وما زالت تحتوي بيانات/نصوص تجريبية — تُنظَّف عند استخدامها.

## Theme وRTL
- الشعار: `src/assets/brand/logo.svg` عبر `BrandLogo` (`src/app/components/`) مضمّناً بلا خلفية، وكلمة «مونة» ملوّنة بـ `primary` عبر `.brand-logo` في `index.css`؛ لا تضع ملفات المصدر في `dist/` (يُمسح مع كل Build).
- ألوان الهوية مطبّقة في `src/index.css` (`--brand-*`، والـ Hex هناك فقط): Dark Brown #2B1A14، Burgundy #7A1F2B، Olive #5B6B3A، Orange #E8A35C، Cream #EFE3CF، Ivory #FBF5EA. استخدم tokens فقط: `primary` (Burgundy)، `background` (Ivory)، `secondary/muted/sidebar` (Cream)، `success` (Olive)، `warning` (Orange)، `info`، `destructive`. Dark mode بلا هوية بعد.
- الواجهة عربية RTL. خصائص منطقية فقط (`ms/me/ps/pe/start/end/text-start/text-end`). ممنوع `ml/mr/pl/pr/left/right`.
- مطبّق: `"rtl": true` في `components.json` (المكونات الجديدة تُضاف RTL تلقائياً)، `migrate rtl` على `ui/`، `DirectionProvider dir="rtl"`، `<html lang="ar" dir="rtl">`، Sidebar بـ `side="right" dir="rtl"`. الأيقونات الاتجاهية تحتاج `rtl:rotate-180`.
- المسارات بالبادئة `/admin/...`. Responsive: Desktop أساسي + Tablet + Mobile.

## Git Safety
- الفرع الحالي: `admin/dashboard-foundation`.
- ممنوع دون موافقة صريحة: commit، push، PR، merge، حذف/تبديل/إنشاء branch، تعديل remote أو التاريخ.
- **Farah تنفّذ الـ commit بنفسها:** في آخر كل مهمة أعطِ أوامر PowerShell جاهزة (`git add` لملفات المهمة + `git commit -m`) مع رسالة الـ commit، ولا تنفّذ commit.

## طريقة العمل
- مهمة واحدة في كل مرة. خطة قصيرة (3–6 أسطر) ثم انتظار «تمام».
- لا تنتقل للمهمة التالية تلقائياً. لا تدّعِ نجاح اختبار لم يُشغَّل.
- عند نقص معلومة: لا تخترعها، اسأل Farah.

## الحالة
- **آخر مهمة مكتملة:** مواءمة Swagger v3.3.0 + إزالة QR من الداشبورد — 2026-12-01.
- **المهمة التالية:** لا مهام قابلة للتنفيذ. ينتظر الباك: `docs/api/BACKEND_OPEN_ITEMS.md` (ADM-73). لا `cart` في الداشبورد.
- **ينتظر خارج الكود:** أسئلة §12 في الخطة (أهمها س1، س2، س17، س20، س26)، وإبلاغ A بتعديل `part-a-routes.tsx` وعقود C4–C8.
- **معلّق:** خطأ Lint واحد في `chart-area-interactive.tsx` (غير معروض، ADM-30)؛ هوية Dark mode؛ Pagination Contract (س9). قاعدة `only-export-components` موقوفة لـ `components/ui` فقط.
- **تشغيل للمعاينة:** `D:\mouneh\.claude\launch.json` (اسم `admin-dev`).
