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
- بعد كل مهمة: PROGRESS.md ← حالة المهمة في الخطة ← CLAUDE.md (فقط إن تغيّر سياق دائم). عدّل الأجزاء المطلوبة فقط.

## مسؤوليات Part B
Dashboard Foundation (Layout, Sidebar config, routing, permissions, shared components)، Auth، Dashboard Home، Orders + Filtered Views، Delivery & Shipping، Super Admin.
**Part A (لا تعدّل ولا تنسخ):** Products، Grandmothers، Categories/Seasons، Boxes/Packaging، QR/Audio، Subscriptions، Customers، Reports.

## التقنيات المعتمدة (المثبتة فعلياً)
- React 19، TypeScript 6، Vite 8 (port 5174)، Tailwind v4، shadcn/ui 4 (style `radix-vega`)، radix-ui، lucide-react، `cn` (عبر `@/lib/utils`). الخط: Cairo Variable مستضاف ذاتياً (`@fontsource-variable/cairo`).
- React Router 7 (`react-router-dom`)، TanStack Table 9، Zod 4، axios (أساس Shared API Client).
- **غير معتمدة بعد:** TanStack Query، React Hook Form، date-fns، react-day-picker. لا تضف أي مكتبة دون موافقة Farah.
- لا تعدّل إعدادات TS/ESLint/Vite/Build دون موافقة.
- Scripts: `npm run dev` / `build` / `lint`. Type check: `npx tsc -p tsconfig.app.json --noEmit`. لا يوجد سكربت اختبارات.

## البنية
- `src/components/ui/` — مكونات shadcn (تبقى مكانها). إضافة مكون: `npx shadcn@latest add <name>` فقط. لا تعديل يدوي إلا Theme Tokens.
- `src/components/` — ملفات Dashboard Block وLogin Block (تُكيَّف ولا يعاد بناؤها، ولا تُحذف Sidebar).
- **تسجيل المسارات:** أقسام B في `src/app/router/routes/part-b-routes.tsx`، وأقسام A في `part-a-routes.tsx` (**ملك A** — Contract 8، لا تعدّل مدخلاتها). استخدم `sectionRoute(getSidebarItem(ROUTES.x), children)` و`pendingRoute` من `route-helpers.tsx`؛ الصفحة الجديدة تستبدل الـ placeholder. روابط: `orderDetailsPath(id)`، `customerOrdersPath(id)`.
- Router: Data Router (`createBrowserRouter`) في `src/app/router/router.tsx`. المسارات في `ROUTES` (`paths.ts`). عنوان الصفحة عبر `handle: { title }` ويقرؤه `SiteHeader`. كل صفحات الداشبورد أبناء `DashboardLayout` (`src/app/layouts/`).
- التنقل: `src/app/config/sidebar-config.ts` (16 عنصراً، مجموعتان، `owner` A/B، `visibility`، `requiredPermission`). نصوص الـ Shell في `src/app/labels.ts`.
- الصلاحيات: كتالوج **مؤقت** مفصّل `section.action` — المعرّفات والمجموعات في `src/app/config/permissions-config.ts` (غيّر القيم هناك فقط عند وصول المفاتيح الرسمية)، التسميات في `permissions-labels.ts`، والكتالوج الجاهز للواجهة `permission-catalog.ts`. استخدم ثوابت `PERMISSIONS` دائماً (لا نصوص مفاتيح في المكونات). المنطق في `src/shared/lib/permissions/access.ts` (`requiredPermission` مفتاح أو «أيٌّ من» قائمة)، والـ Hook `usePermission` (`can`, `canAccess`, `isSuperAdmin`). Super Admin وصول كامل. `HomeGate` يحوّل من لا يملك `dashboard.view`.
- **المدراء (2026-11-28):** صلاحيات مخصصة لكل مدير (لا أدوار إلزامية) عبر `PermissionPicker` (`src/shared/components/permission-picker/`). إدارة المدراء قابلة للتفويض بـ `admins.*`؛ لا يعدّل المدير صلاحياته/حسابه ولا يمنح ما لا يملكه (`useGrantablePermissions`). **صفحة «الأدوار والصلاحيات» حُذفت (قرار Farah 2026-11-28)** — الصلاحيات تُدار من «إدارة المدراء» فقط.
- Guards في `src/app/router/guards/` موصولة: `RequireAuth` يحيط بالـ Layout، وكل قسم من `sidebar-config` له `RequirePermission` (403 في مكانها). الـ Sidebar يُصفّى بالصلاحيات دائماً.
- **Auth:** `AuthProvider` في `src/app/providers/` (يركّبه `AppRoot`)، `useAuth()` في `src/shared/hooks/` (Contract 3)، الـ Service في `src/features/auth/api/`. Contract **PROPOSED** في `docs/api-contracts/auth.md` (Cookie httpOnly، بلا Token في الواجهة).
- **الطلبات (Stage 2):** الإجراءات من `src/features/orders/lib/status-flow.ts` (`getOrderActions`؛ `available_actions` من الـ Backend أولاً) عبر `OrderActionsBar` + `useOrderActions` (إعادة تحميل بعد كل نجاح). العروض المفلترة = إعداد في `views/order-views.ts` فوق `OrdersPage` والأعمدة من `components/orders-columns.tsx` — أضف عرضاً بالإعداد لا بصفحة جديدة. ملخص الجدة `lib/grandma-summary.ts` (بلا بيانات العميل/الأسعار).
- **عرض الطلبات المشترك:** أنواع/حالات الطلب وتسمياتها وشاراتها في `src/shared/order-display/` (استخدمها أي Feature تعرض طلبات). منطق الطلبات في `features/orders` فقط.
- **نماذج وإعدادات:** `shared/components/form-dialog/FormDialog.tsx` (إضافة/تعديل، يُركّب فقط عند الفتح)، `settings-card/SettingsCard.tsx` + `SettingsLoader.tsx` (صفحات الإعدادات). Super Admin في `src/features/super-admin/<feature>/` (كل ملف `<feature>.ts` يجمع types + API + labels للإعدادات الصغيرة).
- **قراءة البيانات:** Feature hook يستخدم `useApiQuery(key, fetcher, { keepPreviousData? })` من `src/shared/hooks/` (لا TanStack Query). التواريخ عبر `src/shared/lib/format/date.ts`. مثال كامل: `src/features/orders/` (ADM-10/11): حالة الجدول في الـ URL (`useOrdersQueryParams`)، الحالات → `OrderStatusBadges`، الأبعاد → `OrderTypeIndicators`.
- **قوائم الإعدادات البسيطة:** `src/features/delivery-shipping/components/ManagedListSection.tsx` + Adapter (`api/managed-entities.ts`) لكل كيان (اسم/رسوم/تفعيل). صلاحيات الإجراءات عبر `usePermission().can(PERMISSIONS.x)` داخل الصفحة.
- **API:** كل الطلبات عبر `apiRequest<T>()` في `src/shared/lib/api/api-client.ts`، والأخطاء `ApiError` (`api-error.ts`). Base URL من `VITE_API_BASE_URL` (`.env.example`)؛ بدونه: `not_configured` — **اللوحة مغلقة خلف الدخول حتى يتوفر Backend**.
- المسار بلا صفحة داخل `/admin` يعرض `UnderConstructionPage`.
- **المكونات المشتركة (`src/shared/components/`) — استخدمها ولا تكررها:** `data-table/` (`DataTable` + `createDataTableColumnHelper<T>()` + `DataTableColumnHeader` + `DataTableRowActions`؛ الترتيب والترقيم server-side: `page` من 1 و`pageSize` و`total`)، `status-badge/` (`label` + `tone`؛ ربط الحالات بالـ tone داخل الـ Feature)، `confirm-dialog/` (سبب اختياري/إلزامي، يُغلق بعد نجاح `onConfirm` فقط)، `form-fields/` (Text/Number/Textarea/Date/Select/Switch)، `loading-state/`، `error-state/`، `empty-state/`. نصوصها الافتراضية في `src/shared/labels.ts`.
- **Types & Contracts:** عقود PROPOSED في `docs/api-contracts/` (README للـ Conventions/Pagination/Errors + auth/orders/delivery-shipping/super-admin). Types: `src/shared/types/` (common، pagination، api-response، auth، access) و`src/features/<feature>/types/`. حقول `PROVISIONAL`/`PENDING` معلّمة. **لا تضف حقولاً مالية للطلب قبل الاتفاق (Contract 4)، وأبلغ A بأي تغيير في Order.**
- `src/app/` (layouts, router, providers, config) · `src/shared/` (components, hooks, lib/api, types) · `src/features/<feature>/` (pages, components, api, hooks, types, labels.ts).
- المصدر المرجعي لـ shadcn: https://github.com/shadcn-ui/ui

## قواعد Architecture
- `Page → Feature Hook → Feature API Service → Shared API Client → Backend`. لا fetch/axios داخل Components، ولا URLs داخل Pages.
- ممنوع الاستيراد بين Features؛ المشترك في `shared/`. Orders views داخل `features/orders/views/`.
- Backend مصدر الحقيقة: الصلاحيات، الحالات، الانتقالات، الأسعار، الرسوم، can_cancel، payment_deadline، العمولة.
- `status` منفصل عن `payment_status`. `order_type` = regular | shipping | event فقط؛ Scheduled وGift أعلام منفصلة.
- الصلاحيات على 3 طبقات: Sidebar، Route Guard، Actions — بنفس مفاتيح `PERMISSIONS`.
- Header Comment إنجليزي لكل Component/Hook/Page/Service (§18).
- نصوص UI عربية في `labels.ts` لكل Feature؛ أسماء الكود إنجليزية.

## No Mock Data (إلزامي)
لا Mock Data، لا MSW، لا Fake Responses، لا سجلات تجريبية داخل المكونات، لا مجلدات mocks/handlers. عند غياب API: Loading/Empty/Error حقيقية.
**استثناءات مؤقتة معتمدة (2026-11-28)، كلاهما في `npm run dev` فقط ومحذوفان من الـ Build ويُزالان عند ربط الـ Backend:**
1. Dev Preview Session — `src/app/providers/dev-preview-session.ts` عبر `VITE_DEV_PREVIEW_ROLE`/`VITE_DEV_PREVIEW_PERMISSIONS`.
2. Preview Data — `src/preview/` (README) عبر `VITE_PREVIEW_DATA=true`. كل Feature API Service = تنفيذ HTTP + سطر تبديل `PREVIEW_DATA_ENABLED ? preview : http` (`TODO: Replace with real API integration`). **لا تضع بيانات في المكونات ولا تكبّر البيانات**؛ أي Service جديد يحتاج معاينة يضيف مصدراً في `src/preview/sources/` بنفس الواجهة.
ملاحظة: `section-cards` و`chart-area-interactive` و`nav-documents` و`nav-secondary` غير معروضة وما زالت تحتوي بيانات/نصوص تجريبية — تُنظَّف عند استخدامها.

## Theme وRTL
- الشعار: `src/assets/brand/logo.svg` عبر `BrandLogo` (`src/app/components/`) مضمّناً بلا خلفية، وكلمة «مونة» ملوّنة بـ `primary` عبر `.brand-logo` في `index.css`؛ لا تضع ملفات المصدر في `dist/` (يُمسح مع كل Build).
- ألوان الهوية مطبّقة في `src/index.css` (`--brand-*`، والـ Hex هناك فقط): Dark Brown #2B1A14، Burgundy #7A1F2B، Olive #5B6B3A، Orange #E8A35C، Cream #EFE3CF، Ivory #FBF5EA. استخدم tokens فقط: `primary` (Burgundy)، `background` (Ivory)، `secondary/muted/sidebar` (Cream)، `success` (Olive)، `warning` (Orange)، `info`، `destructive`. Dark mode بلا هوية بعد.
- الواجهة عربية RTL. خصائص منطقية فقط (`ms/me/ps/pe/start/end/text-start/text-end`). ممنوع `ml/mr/pl/pr/left/right`.
- مطبّق: `"rtl": true` في `components.json` (المكونات الجديدة تُضاف RTL تلقائياً)، `migrate rtl` على `ui/`، `DirectionProvider dir="rtl"`، `<html lang="ar" dir="rtl">`، Sidebar بـ `side="right" dir="rtl"`. الأيقونات الاتجاهية تحتاج `rtl:rotate-180`.
- المسارات بالبادئة `/admin/...`. Responsive: Desktop أساسي + Tablet + Mobile.

## Git Safety
- الفرع الحالي: `feature/dashboard-foundation` (ADM-01 → ADM-06).
- ممنوع دون موافقة صريحة: commit، push، PR، merge، حذف/تبديل/إنشاء branch، تعديل remote أو التاريخ.
- **Farah تنفّذ الـ commit بنفسها:** في آخر كل مهمة أعطِ أوامر PowerShell جاهزة (`git add` لملفات المهمة + `git commit -m`) مع رسالة الـ commit، ولا تنفّذ commit.

## طريقة العمل
- مهمة واحدة في كل مرة. خطة قصيرة (3–6 أسطر) ثم انتظار «تمام».
- لا تنتقل للمهمة التالية تلقائياً. لا تدّعِ نجاح اختبار لم يُشغَّل.
- عند نقص معلومة: لا تخترعها، اسأل Farah.

## الحالة
- **آخر مهمة مكتملة:** Stage 3 كاملة (ADM-30 → ADM-36) — 2026-11-28. كل مهام IMPLEMENTATION_PLAN.md منفّذة؛ Checkpoints 0–3 مكتملة تقنياً (بنود خارجية معلّقة).
- **المهمة التالية:** لا مهام جديدة في الخطة. المتبقي: حسم الأسئلة المفتوحة (§15) وربط الـ Backend الحقيقي (`VITE_API_BASE_URL`) وإبلاغ Part A بالعقود المشتركة.
- **ينتظر خارج الكود:** تأكيد العقود مع الـ Backend (س5–س13)، وإبلاغ Part A بعقد Order (Contract 4) بما فيه `customer_name`/`grandma_name`، وEndpoint قائمة الجدّات لفلتر الجدة.
- **معلّق:** خطأ Lint واحد في `chart-area-interactive.tsx` (غير معروض، ADM-30)؛ هوية Dark mode؛ Pagination Contract (س9). قاعدة `only-export-components` موقوفة لـ `components/ui` فقط.
- **تشغيل للمعاينة:** `D:\mouneh\.claude\launch.json` (اسم `admin-dev`).
