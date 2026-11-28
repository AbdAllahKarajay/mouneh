# IMPLEMENTATION_PLAN.md
# مونة الجدّات — Part B Implementation Plan
## Dashboard Foundation, Orders & Super Admin

> هذه الوثيقة هي المرجع التنفيذي لعمل Part B في مشروع Dashboard منصة «مونة الجدّات».
>
> اقرأ هذه الوثيقة كاملة قبل البدء بالتنفيذ، والتزم بحدود المسؤوليات والقرارات الموضحة فيها.
>
> **قرار أساسي:** المشروع حالياً Frontend فقط، ولا نستخدم Mock Data أو MSW أو Fake API Responses. نبني UI وTypes وAPI Contracts وAPI Services جاهزة للربط مع الـ Backend الحقيقي عندما تتوفر APIs.

---

# 0. تعليمات البداية لـ Claude Desktop

قبل تنفيذ أي مهمة:

1. اقرأ ملف `IMPLEMENTATION_PLAN.md` كاملاً.
2. اقرأ ملف `CLAUDE.md` إن كان موجوداً.
3. تأكد من وجود `docs/concept.md`.
4. إذا لم يكن موجوداً، توقف واطلب من المستخدم توفيره.
5. لا تقرأ `concept.md` كاملاً دفعة واحدة. اقرأ الأقسام المرتبطة بالمهمة الحالية فقط.
6. افحص بنية المشروع الحالية قبل اقتراح أي تعديل.
7. افحص `package.json` وملف Lock لمعرفة المكتبات الموجودة فعلياً.
8. لا تفترض وجود مكتبة أو إعداد أو ملف لمجرد أنه مذكور في خطة مقترحة.
9. لا تبدأ التنفيذ قبل حسم الأسئلة المفتوحة في القسم 15 التي تؤثر على المهمة.
10. ابدأ بمهمة `ADM-00` بعد إنهاء مرحلة الفحص الأولي.

## طريقة التنفيذ

- نفّذ مهمة واحدة فقط في كل مرة.
- قبل أي مهمة، اكتب خطة قصيرة من 3–6 أسطر توضح:
  - الهدف.
  - الملفات التي ستنشئها أو تعدلها.
  - الـ Contracts التي ستعتمد عليها.
  - طريقة التحقق من نجاح التنفيذ.
- انتظر موافقة Farah بعبارة «تمام» قبل تنفيذ الخطة.
- يمكن تجاوز طلب الموافقة فقط في التعديلات الصغيرة جداً التي لا تغير بنية المشروع أو سلوكه.
- لا تنتقل للمهمة التالية تلقائياً.
- بعد انتهاء كل مهمة، اعرض ملخص التغييرات والاختبارات والنتائج، ثم انتظر المهمة التالية.

---

# 1. Project Context

## 1.1 فكرة المنصة

«مونة الجدّات» منصة تجارة إلكترونية تجمع منتجات الطعام المنزلي والمونة والوجبات والصناديق والاشتراكات التي تقدمها عدة جدّات.

تعمل المنصة كمتجر موحد يضم عدة جدّات، وليس مجموعة متاجر منفصلة.

يدعم النظام:
- المنتجات المنزلية.
- المأكولات والوجبات.
- منتجات المونة.
- الصناديق.
- الاشتراكات.
- الهدايا.
- طلبات المناسبات.
- الطلبات المجدولة.
- الشحن الخارجي.

## 1.2 أنواع المستخدمين

- Guest
- Customer
- Admin
- Super Admin

هذه الوثيقة تختص بلوحة الإدارة فقط، وبالأخص Admin وSuper Admin.

## 1.3 طبيعة لوحة الإدارة

لدينا Dashboard واحدة تدعم Admin وSuper Admin.

لا نبني مشروعين أو تصميمين منفصلين.

الاختلاف بينهما يكون في:
- Sidebar items.
- Routes المتاحة.
- Permissions.
- Actions المسموحة.
- صفحات إدارة النظام الخاصة بـ Super Admin.

Super Admin يستطيع الوصول إلى جميع أقسام Admin.

## 1.4 الجدّات

الجدّات لا يملكن حسابات Dashboard في النسخة الأولى.

تتواصل الإدارة مع الجدة يدوياً عند الحاجة إلى تجهيز الطلب.

يجب أن توفر صفحة تفاصيل الطلب ملخصاً يمكن نسخه أو طباعته وإرساله إلى الجدة.

لا تنشئ:
- Grandma Login.
- Grandma Dashboard.
- Grandma Permissions.
- Grandma Account Management.

---

# 2. Scope & Ownership

## 2.1 مسؤوليات Part B

Part B مسؤولة عن:

| Feature | Scope |
|---|---|
| Dashboard Foundation | Layout, Sidebar configuration, routing foundation, permissions, shared components |
| Dashboard Auth | Admin login, auth state, protected routes |
| Dashboard Home | Statistics, attention orders, recent orders, upcoming deliveries |
| Orders | Unified orders table, filters, details, actions, status transitions |
| Orders Views | Scheduled, events, shipping, gifts filtered views |
| Delivery & Shipping | Local delivery settings, shipping countries, shipping companies, tracking |
| Super Admin | Admin management, roles, permissions, system settings, payment settings, commission, activity log |

## 2.2 مسؤوليات Part A

Part A مسؤولة عن:

- Products.
- Grandmothers.
- Categories and Seasons.
- Boxes and Packaging.
- QR and Audio Messages.
- Subscriptions.
- Customers.
- Reports, including Grandma Entitlements.

لا تعدل مجلدات هذه الميزات.

لا تنشئ نسخاً بديلة منها داخل Features التابعة لك.

## 2.3 مسؤولية Sidebar

B تجهز Sidebar configuration مشتركة تحتوي جميع عناصر التنقل المتفق عليها.

لكن:
- صفحات A تملكها A.
- Routes الخاصة بصفحات A تملكها A.
- Types الخاصة بصفحات A تملكها A.
- API services الخاصة بصفحات A تملكها A.
- Business Logic الخاصة بصفحات A تملكها A.

إذا احتاجت B رابطاً أو Contract من A، يتم الاتفاق عليه أولاً.

## 2.4 حدود المشروع

هذه الوثيقة تخص Dashboard Part B.

لا تخلط تنفيذ Features الموقع التابعة لـ B مع مهام الداشبورد.

Features الموقع مثل:
- Registration.
- OTP.
- Customer Profile.
- Addresses.
- Cart.
- Checkout.
- My Orders.
- Customer Order Details.
- Customer Header Actions.

تبقى ضمن ملكية B، لكن لها خطة تنفيذ منفصلة.

---

# 3. Development Principles

## 3.1 Feature-Based Architecture

نقسم المشروع حسب الـ Feature وليس حسب نوع الملفات فقط.

كل Feature مسؤولة عن:
- Pages.
- Components.
- Types.
- API Services.
- Hooks.
- State.
- Validation.
- Business Logic الخاصة بها.

لا نضع كل الصفحات في مجلد واحد، ولا نضع كل API files في مجلد مركزي يحتوي منطق جميع الميزات.

## 3.2 Contract First

قبل بناء أي Feature:

1. افهم السيناريو.
2. حدد البيانات المطلوبة.
3. حدد مالك البيانات.
4. حدد Type.
5. حدد API Contract.
6. حدد العمليات المتاحة.
7. ابنِ API Service.
8. ابنِ UI.
9. اربط State بالـ Service.
10. تحقق من Loading/Error/Empty/Success.

لا تبنِ الواجهة على افتراضات غير موثقة عن شكل البيانات.

## 3.3 No Mock Data

**هذا قرار إلزامي في المشروع الحالي.**

> **استثناء مؤقت معتمد (Farah — 2026-11-28): بيانات معاينة صغيرة للواجهة.**
> - الهدف معاينة الصفحات المنفّذة ببيانات واقعية قليلة، **وليس بناء Backend وهمي**.
> - تعمل فقط في `npm run dev` مع `VITE_PREVIEW_DATA=true` في `.env.local`، ومحذوفة من الـ Build.
> - كلها في مجلد واحد: `admin/src/preview/` (README فيه). كل Feature API Service يحتفظ بتنفيذ HTTP الحقيقي وينتهي بسطر تبديل واحد معلّم بـ `TODO: Replace with real API integration`. الـ Pages والـ Hooks لا تتغير.
> - لا MSW ولا اعتراض شبكة ولا مكتبات. القراءة فقط لكل الصفحات؛ إدارة المدراء (إضافة/تعديل/صلاحيات/تفعيل/حذف) تعمل في الذاكرة لاختبار سير العمل وتُمسح عند التحديث؛ باقي عمليات الحفظ تعرض «غير متاحة في وضع المعاينة».
> - **يجب إزالته عند ربط الـ Backend الحقيقي.**

لا تستخدم:
- Mock Data.
- MSW.
- Fake API Responses.
- Fake Success Responses.
- Fake Orders.
- Hardcoded sample records.
- Fake Activity Logs.
- Local simulated mutations.
- Mock payment transitions.

لا تنشئ مجلد `mocks` أو `mock-data` أو `handlers` لهذه المرحلة.

لا تضف MSW أو أي Mocking Library.

إذا لم تتوفر API حقيقية بعد:

- ابنِ TypeScript Types.
- ابنِ API Contracts.
- ابنِ API Services.
- ابنِ UI Components.
- جهز Loading State.
- جهز Empty State.
- جهز Error State.
- جهز Validation.
- جهز واجهة عرض البيانات دون اختراع سجلات.

يمكن عرض Empty State حقيقية عند عدم وجود بيانات، أو حالة انتظار الربط عند عدم توفر API.

لا تضع بيانات تجريبية داخل المكونات حتى يبدو التصميم ممتلئاً.

## 3.4 API Ready Architecture

يجب أن يكون الانتقال إلى Backend لاحقاً مباشراً قدر الإمكان.

التدفق المطلوب:

`Page → Feature Hook → Feature API Service → Shared API Client → Backend`

لا تستدعِ `fetch` أو Axios مباشرة من Component.

لا تضع API URLs داخل Pages أو Components.

لا تكرر معالجة الأخطاء في كل Feature.

## 3.5 Backend Is the Source of Truth

الـ Backend هو المرجع النهائي في:

- Authentication.
- Permissions.
- Order Status.
- Payment Status.
- Order Status Transitions.
- Prices.
- Fees.
- Cancellation Eligibility.
- Payment Deadlines.
- Commission Values.
- Financial Calculations.

الواجهة تعرض القيم التي يعيدها Backend ولا تعيد اختراع قواعده.

---

# 4. Technology & UI Constraints

## 4.1 Technologies

المعتمد:

- React.
- TypeScript.
- shadcn/ui.

يجب فحص المشروع لمعرفة المكتبات المثبتة فعلياً.

المكتبات التالية تحتاج موافقة Farah قبل إضافتها، إن لم تكن موجودة:

- React Router.
- TanStack Query.
- TanStack Table.
- React Hook Form.
- Zod.
- date-fns.

لا تضف مكتبات جديدة من تلقاء نفسك.

لا تغير:
- TypeScript configuration.
- ESLint configuration.
- Vite configuration.
- Build configuration.

إلا بعد موافقة Farah.

## 4.2 shadcn/ui

لدينا بلوكات جاهزة تم تنزيلها:

- Dashboard Block.
- Login Block.

يجب تكييف هذه البلوكات مع المشروع.

لا تعِد بناء Dashboard Layout من الصفر.

لا تحذف Sidebar الجاهز.

لا تستبدل التصميم الأساسي بLayout مختلف دون موافقة.

عند الحاجة إلى shadcn components جديدة:

استخدم CLI فقط:

`npx shadcn@latest add <component-name>`

لا تكتب shadcn component يدوياً.

لا تعدل ملفات `components/ui` إلا في حدود Theme Tokens المسموح بها.

## 4.3 Brand Identity

استخدم ألوان الهوية الرسمية:

| Token | Hex |
|---|---|
| Dark Brown | #2B1A14 |
| Burgundy | #7A1F2B |
| Olive Green | #5B6B3A |
| Orange | #E8A35C |
| Cream | #EFE3CF |
| Ivory White | #FBF5EA |

الاستخدام المقترح:

- Burgundy للأزرار الرئيسية والحالات النشطة.
- Dark Brown للنصوص والعناوين.
- Olive Green لحالات النجاح والتفعيل.
- Orange للتنبيه والإبراز.
- Cream للخلفيات الثانوية.
- Ivory White للخلفيات الأساسية.

لا تضع Hex Colors مباشرة داخل Components.

استخدم CSS Variables / Theme Tokens مركزية.

لا تنشئ Palette مختلفة بين Admin وSuper Admin.

## 4.4 RTL

الواجهة عربية RTL.

استخدم Logical CSS Properties فقط.

مسموح:
- `ms-*`
- `me-*`
- `ps-*`
- `pe-*`
- `text-start`
- `text-end`
- `start-*`
- `end-*`

ممنوع:
- `left-*`
- `right-*`
- `ml-*`
- `mr-*`
- `pl-*`
- `pr-*`

راجع اتجاه الأيقونات والأسهم وعناصر التنقل.

## 4.5 Language

- النصوص الظاهرة للمستخدم باللغة العربية.
- أسماء المتغيرات والـ Types والـ Functions باللغة الإنجليزية.
- ضع النصوص العربية الخاصة بكل Feature داخل `labels.ts`.
- لا تكرر النصوص العربية داخل عشرات المكونات إذا كان يمكن تنظيمها مركزياً داخل Feature.

## 4.6 Responsive Design

كل صفحة يجب أن تعمل على:
- Desktop.
- Tablet.
- Mobile.

الـ Desktop هو الهدف الأساسي للوحة الإدارة.

يجب أن تكون:
- Sidebar قابلة للطي.
- الجداول قابلة للتعامل مع الشاشات الصغيرة.
- النماذج واضحة.
- Dialogs مناسبة للشاشة.
- لا يوجد Horizontal Overflow غير مقصود.

---

# 5. Architecture & Folder Structure

الهيكل المقترح:

```text
src/
  app/
    layouts/
      DashboardLayout.tsx
    router/
      router.tsx
      route-config.ts
    providers/
    config/
      sidebar-config.ts
      permissions-config.ts

  shared/
    components/
      ui/
      data-table/
      status-badge/
      confirm-dialog/
      form-fields/
      page-header/
      empty-state/
      error-state/
      loading-state/

    hooks/
      useAuth.ts
      usePermission.ts

    lib/
      api/
        api-client.ts
        api-error.ts
      permissions/
      status-flow.ts
      utils/

    types/
      api-response.ts
      pagination.ts
      common.ts

  features/
    auth/
      pages/
      components/
      api/
      hooks/
      types/
      labels.ts

    dashboard-home/
      pages/
      components/
      api/
      hooks/
      types/
      labels.ts

    orders/
      pages/
      components/
      api/
      hooks/
      types/
      labels.ts
      views/
        scheduled/
        events/
        shipping/
        gifts/

    delivery-shipping/
      pages/
      components/
      api/
      hooks/
      types/
      labels.ts

    super-admin/
      admins/
        pages/
        components/
        api/
        hooks/
        types/
        labels.ts

      roles-permissions/
        pages/
        components/
        api/
        hooks/
        types/
        labels.ts

      system-settings/
        pages/
        components/
        api/
        hooks/
        types/
        labels.ts

      payment-settings/
        pages/
        components/
        api/
        hooks/
        types/
        labels.ts

      commission/
        pages/
        components/
        api/
        hooks/
        types/
        labels.ts

      activity-log/
        pages/
        components/
        api/
        hooks/
        types/
        labels.ts
```

يمكن تعديل الهيكل ليتناسب مع الموجود فعلياً، لكن يجب الحفاظ على فصل المسؤوليات.

## 5.1 Feature Boundaries

ممنوع الاستيراد المباشر بين Features.

مثلاً:

- `features/orders` لا تستورد من `features/delivery-shipping`.
- `features/dashboard-home` لا تستورد من `features/super-admin`.
- `features/super-admin` لا تستورد من Features A.

المشترك يوضع في `shared/`.

ملاحظة مهمة حول Orders:

العروض المجدولة والمناسبات والشحن والهدايا تعتمد على نفس Orders Domain.

لذلك اجعلها صفحات فرعية داخل `features/orders/views/` وتستخدم مكونات Orders الداخلية دون كسر حدود Features.

إذا ظهر احتياج لمكون مشترك فعلاً، انقله إلى `shared/` فقط إذا كان عاماً وقابلاً لإعادة الاستخدام، ولا تنقل Business Logic الخاص بالطلبات إلى Shared.

---

# 6. Shared Dashboard Foundation

## 6.1 Dashboard Layout

يعتمد على Dashboard Block الموجود.

يتضمن:

- Sidebar.
- Header.
- Main Content.
- Breadcrumbs عند الحاجة.
- Active Route State.
- User Profile.
- Notifications entry point.
- Responsive behavior.

يجب أن يدعم Admin وSuper Admin من نفس Layout.

## 6.2 Sidebar Configuration

جهز Sidebar Configuration مركزية.

كل عنصر يحتوي على:

- `label`
- `route`
- `icon`
- `requiredPermission`
- `group`
- `visibility`

### Admin Navigation

- الرئيسية.
- الطلبات.
- الجدّات.
- المنتجات.
- التصنيفات والمواسم.
- الاشتراكات.
- المناسبات.
- التوصيل والشحن.
- الصناديق والهدايا.
- العملاء.
- التقارير.

### Super Admin Navigation

Super Admin يستطيع الوصول إلى جميع عناصر Admin، بالإضافة إلى:

- إدارة المدراء.
- الأدوار والصلاحيات.
- إعدادات النظام.
- إعدادات الدفع.
- العمولة.
- سجل النشاطات.

ملاحظة الملكية:

- صفحات الجدّات والمنتجات والتصنيفات والاشتراكات والصناديق والعملاء والتقارير عند A.
- صفحات الطلبات والمناسبات كعرض مفلتر والتوصيل والشحن وSuper Admin عند B.
- لا تنشئ Pages فارغة داخل مجلدات A.

## 6.3 Permissions

طبّق الصلاحيات على ثلاث طبقات:

1. Sidebar visibility.
2. Route Guard.
3. Action visibility/availability.

أنشئ `usePermission()` بواجهة متفق عليها:

`can(permissionKey)`

لكن لا تفترض Permission Keys النهائية.

استخدم المفاتيح التي يتم الاتفاق عليها مع Backend.

### Rules

- إخفاء عنصر Sidebar لا يكفي للحماية.
- Route Guard يمنع الوصول المباشر.
- Backend يجب أن يتحقق من الصلاحيات أيضاً.
- Super Admin لديه وصول كامل.
- Admin لا يستطيع منح نفسه صلاحيات أعلى.
- لا تسمح بتنفيذ Action غير مسموح حتى لو حاول المستخدم الوصول إليه مباشرة.

## 6.4 DataTable

مكون عام قابل لإعادة الاستخدام.

يدعم:

- Columns.
- Rows.
- Sorting عند الحاجة.
- Search.
- Filters.
- Pagination.
- Row Actions.
- Loading.
- Empty.
- Error.
- Responsive behavior.

لا تضع Order Business Logic داخله.

## 6.5 StatusBadge

مكون موحد لعرض الحالات.

لا يقرر انتقال الحالة.

يستقبل Status ويحدد المظهر المناسب له.

## 6.6 ConfirmDialog

يدعم:
- عنوان.
- وصف.
- Confirm.
- Cancel.
- Reason Input عند الحاجة.
- Loading أثناء تنفيذ العملية.
- Error feedback.

استخدمه للعمليات الحساسة.

## 6.7 Form Helpers

جهز مكونات موحدة للحقول:
- Text input.
- Number input.
- Select.
- Date picker.
- Textarea.
- Switch.
- Validation message.

لا تضف مكتبات Form أو Validation قبل الموافقة.

## 6.8 UI States

كل جدول أو قائمة أو عملية يجب أن تدعم:

- Loading.
- Empty.
- Error.
- Success.
- Pending mutation.
- Mutation error.

---

# 7. Authentication & Admin Access

## 7.1 Login

صفحة دخول الأدمن تعتمد على Login Block الموجود.

الحقول:
- Email أو Username حسب Backend Contract.
- Password.

تشمل:
- Show/Hide Password.
- Validation.
- Loading.
- Error message.
- Login action.

لا تضف Customer Registration إلى Dashboard.

## 7.2 Authentication State

جهز `useAuth()` حسب الـ Contract المعتمد.

يوفر:

- `user`
- `isLoggedIn`
- `requireLogin()`
- `logout()`

يمكن إضافة خصائص أخرى بعد الاتفاق على Auth Contract.

## 7.3 Login Flow

1. المستخدم يفتح Dashboard.
2. إذا لم يكن مسجلاً، يوجه إلى Login.
3. يرسل بيانات الدخول إلى API.
4. عند نجاح المصادقة، يحصل على المستخدم والدور والصلاحيات وفق Backend Contract.
5. يتم تجهيز Sidebar حسب الصلاحيات.
6. يتم توجيهه إلى الصفحة الرئيسية المسموحة.

## 7.4 Unauthorized States

- 401: التعامل مع انتهاء المصادقة وفق Backend Contract.
- 403: عرض Access Denied.
- Network Error: رسالة مناسبة وإمكانية إعادة المحاولة.
- Server Error: عرض رسالة خطأ مناسبة.

لا تخترع Refresh Token Flow إذا لم يكن محدداً من Backend.

---

# 8. Orders Domain

هذه أهم Feature في نطاق B.

## 8.1 Order Dimensions

كل Order له ثلاثة أبعاد مستقلة:

| Dimension | Field | Values |
|---|---|---|
| Order Type | `order_type` | `regular`, `shipping`, `event` |
| Scheduled | `is_scheduled` | boolean |
| Gift | `is_gift` | boolean |

ملاحظات:

- Scheduled ليس نوع طلب مستقلاً.
- Gift ليس نوع طلب مستقلاً.
- لا تنشئ Order Type باسم `gift`.
- لا تنشئ Order Type باسم `scheduled`.

## 8.2 Order Core Fields

الحقول المحورية:

```ts
type OrderType = "regular" | "shipping" | "event";

type OrderStatus =
  | "pending"
  | "awaiting_payment"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "shipped"
  | "in_transit"
  | "delivered"
  | "rejected"
  | "cancelled";

type PaymentStatus =
  | "unpaid"
  | "paid"
  | "failed"
  | "refunded";
```

الحقول المحورية المتفق عليها:

- `order_type`
- `is_scheduled`
- `is_gift`
- `status`
- `payment_status`
- `grandma_id`
- `delivery_date`
- `delivery_period`
- `prepare_start_date`
- `payment_deadline`
- `reject_reason`
- `cancel_reason`
- `can_cancel`

تحتاج Order أيضاً إلى مراجع وحقول إضافية مثل:
- ID.
- Order Number.
- Customer Reference.
- Items.
- Totals.
- Address.
- Created At.
- Updated At.

لكن هذه ليست Schema نهائية.

يجب مراجعة `concept.md` والأقسام الخاصة بالـ Backend Fields قبل تثبيت Type النهائي.

لا تخترع أسماء أو أنواع حقول مالية.

## 8.3 Payment and Order Status

`status` و`payment_status` مستقلان تماماً.

مثال:

- Order Status = Awaiting Payment.
- Payment Status = Unpaid.

لا تدمجهما في Enum واحد.

## 8.4 Unified Orders Table

كل الطلبات تظهر في جدول موحد.

الأعمدة:

- رقم الطلب.
- العميل.
- الجدة.
- نوع الطلب.
- مجدول / غير مجدول.
- هدية / غير هدية.
- تاريخ الطلب.
- موعد التسليم.
- الإجمالي إذا توفر.
- حالة الدفع.
- حالة الطلب.
- الإجراءات.

الفلاتر:

- Search by order number.
- Search by customer.
- Order Type.
- Status.
- Payment Status.
- Grandma.
- Date Range.
- Is Scheduled.
- Is Gift.

يجب أن تعمل الفلاتر مجتمعة.

## 8.5 Order Details

تعرض صفحة التفاصيل:

### General Information
- Order Number.
- Created At.
- Order Type.
- Status.
- Payment Status.
- Scheduled indicator.
- Gift indicator.

### Customer
- Customer name.
- Contact information.
- Address where applicable.

### Items
- Product name.
- Quantity.
- Unit price.
- Item total.
- Grandma reference.

### Grandma Information

المعلومات التشغيلية المسموح بها للإدارة:

- Grandma name.
- Admin contact phone.
- Order hours.
- Relevant preparation details.

هذه المعلومات لا تظهر للعميل.

### Delivery Information

حسب نوع الطلب:
- Delivery Address.
- Delivery Date.
- Delivery Period.
- Shipping Country.
- Recipient Information.
- Tracking Number.
- Shipping Company.

### Event Information

إذا كان `order_type = event`:

- Event Type.
- Event Date.
- Event Time.
- Number of People.
- Event Location.
- Customer Notes.

### Gift Information

إذا كان `is_gift = true`:

- Recipient.
- Gift Packaging.
- Gift Card.
- Hide Sender.

### Scheduled Information

إذا كان `is_scheduled = true`:

- Delivery Date.
- Delivery Period.
- Preparation Duration.
- Prepare Start Date.

### Payment Information

- Payment Status.
- Payment Deadline.
- Payment URL or Payment Information when returned by Backend.
- Totals returned by Backend.

لا تحسب الأسعار أو الرسوم أو الإجمالي من الواجهة إذا كان Backend هو المسؤول عنها.

## 8.6 Order Status Flows

أنشئ ملفاً مركزياً:

`shared/lib/status-flow.ts`

يحتوي تعريف الانتقالات المسموحة وفق Contract المتفق عليه.

### Regular and Scheduled

`Pending → Confirmed → Preparing → Ready → Out for Delivery → Delivered`

### Event

`Pending → Awaiting Payment → Confirmed → Preparing → Ready → Out for Delivery → Delivered`

### Shipping

`Pending → Awaiting Payment → Confirmed → Preparing → Shipped → In Transit → Delivered`

### Rejected

- Rejected من Pending فقط.
- يتطلب سبب رفض.

### Cancelled

- الإلغاء حسب السياسة والحالة.
- يجب تسجيل السبب وفق Contract.
- لا تفترض إمكانية إلغاء كل الحالات.

لا تعرض Dropdown يسمح باختيار أي Status.

اعرض الإجراءات المسموحة فقط.

## 8.7 Approve / Reject

### Approve

| Order | From | To |
|---|---|---|
| Regular | Pending | Confirmed |
| Scheduled Regular | Pending | Confirmed |
| Shipping | Pending | Awaiting Payment |
| Event | Pending | Awaiting Payment |

### Reject

- Pending فقط.
- Reason Required.
- Confirm Dialog.
- Mutation through API Service.

## 8.8 Payment Flow

في طلبات Event وShipping:

- موافقة Admin تنقل الطلب إلى Awaiting Payment.
- تبدأ مهلة الدفع من القيمة التي يعيدها Backend.
- عند نجاح الدفع، Backend يحدّث حالة الطلب إلى Confirmed.
- لا يقوم Admin بتغيير الحالة إلى Confirmed يدوياً بسبب الدفع.
- لا تحاكي الدفع محلياً.
- لا تنشئ Mock Payment Endpoint.

## 8.9 Cancellation

- استخدم `can_cancel` الذي يعيده Backend.
- استخدم آخر موعد للإلغاء إن كان متاحاً في Contract.
- لا تضع مهلة ثابتة داخل الواجهة.
- عند عدم السماح بالإلغاء، وضح السبب أو الحالة.
- الإلغاء يتطلب السبب عندما ينص Contract على ذلك.
- لا تنفذ Refund محلياً.

## 8.10 Payment Deadline

- `payment_deadline` يأتي من Backend.
- الواجهة تعرض Countdown عند الحاجة.
- الواجهة لا تلغي الطلب بنفسها عند انتهاء المهلة.
- Backend هو المسؤول عن إنهاء المهلة وتحديث حالة الطلب.

## 8.11 Grandma Order Summary

أنشئ ملخصاً يمكن نسخه وطباعته.

يشمل:
- Order Number.
- Grandma Name.
- Products.
- Quantities.
- Delivery Date.
- Prepare Start Date عند وجوده.
- Preparation Notes الضرورية.

لا تضع معلومات حساسة غير لازمة.

## 8.12 Orders API Services

أنشئ Services مستقلة للعمليات التي يدعمها Backend، مثل:

- Get Orders.
- Get Order Details.
- Approve Order.
- Reject Order.
- Update Order Status.
- Cancel Order.
- Get Available Actions إذا كان Backend يدعمها.

لا تفترض أسماء endpoints النهائية.

وثّقها كـ API Contract قبل الربط.

---

# 9. Filtered Orders Views

كل هذه الصفحات تعتمد على Orders Domain نفسه.

لا تكرر البيانات ولا Business Logic.

## 9.1 Scheduled Orders

الشرط:

`is_scheduled = true`

تعرض:
- Order Number.
- Customer.
- Grandma.
- Delivery Date.
- Prepare Start Date.
- Status.
- Items.

الترتيب حسب:
- Prepare Start Date.
- Delivery Date.

لا تنشئ Calendar متقدماً في النسخة الأولى.

## 9.2 Event Orders

الشرط:

`order_type = event`

تعرض:
- Order Number.
- Customer.
- Event Type.
- Event Date.
- Event Time.
- Number of People.
- Delivery Date.
- Payment Status.
- Order Status.

تستخدم نفس Order Details ونفس إجراءات Orders.

## 9.3 Shipping Orders

الشرط:

`order_type = shipping`

تعرض:
- Order Number.
- Customer.
- Destination Country.
- Recipient.
- Preferred Shipping Date إذا توفر.
- Shipping Company.
- Tracking Number.
- Payment Status.
- Order Status.

## 9.4 Gift Orders

الشرط:

`is_gift = true`

تعرض:
- Order Number.
- Order Type الأساسي.
- Customer / Sender.
- Recipient.
- Packaging.
- Gift Card.
- Delivery Date.
- Status.

الهدية ليست نوع طلب مستقلاً.

لا تنشئ Order Type جديداً باسم Gift.

## 9.5 Shared Logic

- كل الصفحات تفتح نفس Order Details.
- كل الصفحات تستخدم نفس Status Flow.
- كل الصفحات تستخدم نفس API Services.
- أي تحديث يظهر في الجدول الموحد والعروض المفلترة.
- لا تنسخ مكونات الموافقة والرفض لكل صفحة.

---

# 10. Delivery & Shipping

## 10.1 Local Delivery

إدارة مناطق التوصيل:

`DeliveryZone`

الحقول المحورية:
- `name`
- `fee`
- `active`

العمليات:
- List.
- Create.
- Update.
- Activate / Deactivate.

## 10.2 Delivery Configuration

قد تشمل الإعدادات وفق التصور:

- Delivery Days.
- Delivery Periods.
- Holidays.
- Minimum Preparation Time.

لكن يجب الاتفاق على API Contract والحقول قبل التنفيذ.

لا تخترع Schema نهائية.

## 10.3 Local Delivery Tracking

- الطلبات المحلية تعرض من Orders.
- لا تنشئ Delivery Orders منفصلة.
- لا تنشئ حالات توصيل مستقلة.
- استخدم Order Status.
- لا تنشئ Driver Role في النسخة الأولى.

## 10.4 International Shipping

`ShippingCountry`

الحقول المحورية:

- `name`
- `fee`
- `active`

العمليات:
- List Countries.
- Add Country.
- Edit Country.
- Activate / Deactivate.

## 10.5 Shipping Companies

إدارة شركات الشحن حسب Contract المتفق عليه.

البيانات قد تشمل:
- Company Name.
- Contact Details إذا كانت مطلوبة.
- Active Status.

لا تفترض حقولاً إضافية دون مراجعة التصور وBackend Contract.

## 10.6 Tracking

عندما يصبح الطلب Shipped:

- يجب توفر Shipping Company.
- يجب توفر Tracking Number.

ثم يمكن متابعة:

`Shipped → In Transit → Delivered`

## 10.7 Permissions

إعدادات التوصيل والشحن لها Permission مستقلة عن متابعة الطلبات إذا كان هذا ما يعتمد عليه Contract.

لا تفترض أن من يستطيع رؤية الطلبات يستطيع تعديل إعدادات الشحن.

---

# 11. Dashboard Home

تُنفذ بعد وجود Orders Types وAPI Contracts.

## 11.1 Statistics

تعرض الصفحة:

- إجمالي الطلبات.
- الطلبات الجديدة.
- الطلبات قيد التحضير.
- طلبات الشحن الجديدة.
- طلبات المناسبات الجديدة.
- الطلبات بانتظار الدفع.
- الاشتراكات النشطة.
- المنتجات غير المتوفرة.

ملكية البيانات:

- Orders: B.
- Subscriptions: A.
- Products: A.

إذا احتاجت الصفحة بيانات A، يتم الاتفاق على Dashboard Summary API أو Contract واضح.

لا تستورد Features A ولا تنسخ منطقها.

## 11.2 Orders Requiring Attention

تعرض:
- Pending Orders.
- Orders Awaiting Payment.
- Orders with upcoming payment deadlines.
- Deliveries due today.
- Scheduled Orders approaching Prepare Start Date.

## 11.3 Recent Orders

تعرض أحدث الطلبات مع رابط إلى Order Details.

## 11.4 Upcoming Deliveries

تعرض مواعيد الطلبات القادمة.

تسليمات الاشتراكات مصدرها A، وتُستهلك عبر Contract فقط إذا تم الاتفاق عليها.

## 11.5 Dashboard Summary API

يُقترح Endpoint موحد:

`GET /dashboard/stats`

يُحسم شكله مع Backend والفريق.

يفضل أن يعيد الإحصائيات المطلوبة من Domains المختلفة دون أن تحاول الواجهة حسابها من عدة مصادر بطريقة قد تنتج أرقاماً متضاربة.

---

# 12. Super Admin

## 12.1 Admin Management

صفحة لإدارة حسابات مدراء المنصة.

العمليات:

- List Admins.
- Get Admin Details.
- Create Admin.
- Update Admin.
- Activate / Deactivate Admin.
- Assign Role.

الحقول النهائية لـ Admin يجب أن تأتي من Backend Contract.

لا تفترض Email أو Username أو حقول إضافية دون تأكيد.

## 12.2 Roles & Permissions

واجهة لإدارة الأدوار والصلاحيات.

الوظائف:
- List Roles.
- Create Role.
- Edit Role.
- View Role Details.
- Assign Permissions.
- Assign Role to Admin.

### Permission Matrix

يمكن تنظيم الصلاحيات حسب:
- Module.
- View.
- Create.
- Edit.
- Delete.
- Manage.

لكن أسماء Permission Keys الرسمية تأتي من Backend.

لا تعتمد أسماء توضيحية على أنها مفاتيح نهائية.

### Permission Rules

- Admin يرى فقط ما تسمح به صلاحياته.
- Super Admin لديه وصول كامل.
- لا يستطيع Admin منح نفسه صلاحيات أعلى.
- يجب حماية Routes وActions.
- لا تعتمد على Sidebar وحده.

## 12.3 System Settings

تعرض الإعدادات العامة التي يدعمها Backend.

قد تشمل وفق التصور:
- Platform Name.
- Language.
- Currency.

لا تضف CMS أو إعدادات غير متفق عليها.

## 12.4 Payment Settings

تشمل وفق Contract:
- Payment Methods.
- Enabled / Disabled.
- Payment Deadline Settings.
- Payment Provider Configuration عند دعمها.

لا تعرض Secret Keys كنص عادي.

لا تنشئ Fake Payment Integration.

## 12.5 Commission

تعرض:
- Current Commission Rate.
- Last Updated.
- Updated By.
- Edit Commission Rate.
- Confirm Changes.

يجب أن تكون قيمة العمولة من Backend.

لا تحسب مستحقات الجدّات في هذه Feature.

تقارير مستحقات الجدّات عند A.

يجب الاتفاق على Contract بين Commission Settings وReports.

## 12.6 Activity Log

يعرض السجلات التي يرسلها Backend.

قد تتضمن:
- Actor.
- Action.
- Module.
- Target.
- Timestamp.
- Details.

الصفحة Read Only.

لا تنشئ Activity Records وهمية.

لا تنفذ Local Activity Log لمحاكاة بيانات Backend.

يمكن تجهيز Type وAPI Service وواجهة العرض قبل توفر Endpoint.

---

# 13. API Architecture

## 13.1 Shared API Client

أنشئ API Client مركزي يتولى:

- Base URL.
- Headers.
- Authentication.
- Request Configuration.
- Response Handling.
- Error Normalization.
- Timeout وفق إعداد المشروع.

لا تضع تفاصيل كل Feature داخله.

## 13.2 API Response Contract

اتفق مع Backend على شكل Response موحد إن أمكن.

لا تفترض أن جميع APIs تستخدم الشكل نفسه إذا لم يكن ذلك مؤكداً.

جهز Types مشتركة مثل:
- ApiResponse.
- ApiError.
- PaginatedResponse.

بناءً على Contract المتفق عليه.

## 13.3 Feature API Services

كل Feature تملك API Services الخاصة بها.

مثال:

```text
features/
  orders/
    api/
      orders.api.ts

  delivery-shipping/
    api/
      delivery.api.ts
      shipping.api.ts

  super-admin/
    admins/api/
    roles-permissions/api/
    system-settings/api/
    payment-settings/api/
    commission/api/
    activity-log/api/
```

## 13.4 Hooks

الـ Pages تتعامل مع Hooks.

الـ Hooks تتعامل مع API Services.

لا تضع API Logic داخل JSX.

## 13.5 API Not Available Yet

إذا لم تصل API:

- لا تنشئ Fake Response.
- لا تعرض سجلات وهمية.
- لا تفترض نجاح Mutation.
- اعرض حالة واضحة تفيد بأن البيانات غير متاحة أو أن الخدمة غير متصلة بعد.
- يمكن اختبار Empty/Error/Loading States باستخدام آليات الاختبار المناسبة دون إدخال بيانات Mock إلى التطبيق.

---

# 14. Cross-Feature Contracts With Part A

يجب أن تبقى نقاط التقاطع واضحة.

## Contract 1: Dashboard Layout

B توفر Layout وSidebar Configuration المشتركة.

A تستهلك Layout والمكونات المشتركة وفق الاتفاق.

لا تعدل B صفحات A.

## Contract 2: Dashboard Components

B توفر:
- DataTable.
- StatusBadge.
- ConfirmDialog.
- Form helpers.
- Shared UI States.

A تستخدمها عند الحاجة.

## Contract 3: Authentication

B توفر `useAuth()` بالواجهة المتفق عليها.

A تستهلكه في Features الموقع.

## Contract 4: Order Type

B تملك Order Domain.

A تحتاج Order Type وبيانات الطلب لتقارير مستحقات الجدّات.

يجب الاتفاق على الحقول المالية وحقول الجدة وحالة الطلب قبل اعتماد Type النهائي.

أي تغيير في هذه الحقول يجب إبلاغ A به قبل التعديل.

## Contract 5: Customer Orders Deep Link

يجب دعم:

`/admin/orders?customer=ID`

عندما يضغط المستخدم على رابط طلبات عميل من Feature العملاء عند A، يفتح جدول الطلبات مفلترًا حسب العميل.

B توفر قراءة Query Parameter وتطبيق الفلتر.

A توفر الرابط في صفحة العميل.

## Contract 6: Commission

B تملك Commission Settings.

A تستهلك قيمة العمولة ضمن تقرير المستحقات وفق Contract متفق عليه.

## Contract 7: Dashboard Summary

B تنسق مع A وBackend للحصول على البيانات اللازمة للصفحة الرئيسية دون استيراد Features A.

## Contract 8: Sidebar Integration

B توفر إعداد Sidebar المركزي.

A تضيف عناصر Features الخاصة بها بالتنسيق مع B، وتملك Routes وصفحاتها.

لا تعدل B ملفات A الداخلية.

---

# 15. Open Questions — يجب حسمها قبل المهام المرتبطة

لا تخترع إجابات لهذه الأسئلة.

اعرض اقتراحاتك على Farah وانتظر موافقتها.

1. هل React Router مثبت؟ وإذا لم يكن، هل نعتمده؟
2. هل TanStack Query مثبت؟ وإذا لم يكن، هل نعتمده؟
3. هل TanStack Table مثبت؟ وإذا لم يكن، هل نعتمده؟
4. هل React Hook Form وZod مثبتان؟ وإذا لم يكونا، هل نعتمدهما؟
5. ما هي حقول Admin النهائية؟
6. ما هي حقول Role النهائية؟
7. ما هي Permission Keys الرسمية؟
8. ما هو API Response Format؟
9. ما هي طريقة Pagination المعتمدة: `page/limit` أم Cursor؟
10. ما هي Endpoints الخاصة بالطلبات؟
11. هل Backend يعيد Available Actions للطلب؟
12. ما هو Contract الخاص بأيام وفترات التوصيل والإجازات؟
13. ما هي حقول شركات الشحن؟
14. ما هو Dashboard Summary API؟
15. كيف ستصل بيانات الاشتراكات القادمة من A؟
16. ما هي حقول Activity Log؟
17. ما هي قواعد التحقق من Commission Rate؟
18. ما هي حقول إعدادات Payment Deadline؟
19. هل Sidebar item الذي لا يملك المستخدم صلاحيته مخفي دائماً؟
20. ما هي سياسة Access Denied: صفحة 403 أم Redirect إلى أول صفحة مسموحة؟

## القرارات المحسومة (Farah — 2026-11-27، ضمن ADM-00)

- **س1–4:** React Router 7 وTanStack Table 9 وZod 4 مثبتة مسبقاً ومعتمدة. axios معتمد كأساس لـ Shared API Client. TanStack Query وReact Hook Form وdate-fns غير مثبتة ومؤجلة لقرار لاحق.
- **المسارات:** معتمد `/admin/...`.
- **RTL:** `"rtl": true` في `components.json` + إعادة إضافة مكونات `ui` عبر CLI بـ `--overwrite` + `dir="rtl" lang="ar"`، بعد التحقق من سلوكه في مستودع shadcn الرسمي (ADM-01).
- **البنية:** `src/components/ui` يبقى مكانه (aliases الخاصة بـ CLI)؛ `src/app/` و`src/shared/` و`src/features/` للباقي.
- **التوثيق:** `docs/concept.md` و`docs/PROGRESS.md` داخل `admin/docs/`، و`CLAUDE.md` داخل `admin/`.
- **Branch:** `feature/dashboard-foundation` لمهام ADM-01 → ADM-06.
- **الخط:** Cairo Variable مستضاف ذاتياً (`@fontsource-variable/cairo`) بدل Inter، لأفضل أداء.
- **معلّق حتى ADM-01:** معالجة أخطاء Lint في ملفات shadcn المولّدة.
- **(ADM-02) س7 مؤقتاً:** مفاتيح صلاحيات مؤقتة بأسماء الأقسام في `app/config/permissions-config.ts` حتى يصل Contract الـ Backend.
- **(ADM-02) س19:** عناصر Sidebar غير المسموحة مخفية.
- **(ADM-02) س20:** الوصول المباشر لمسار غير مسموح يعرض صفحة 403 في مكانها (لا Redirect).
- **(ADM-02) Guards:** تُوصل بالمسارات في ADM-04 مع تسجيل الدخول الحقيقي؛ قبلها لا جلسة وهمية.
- **(ADM-03) Date picker:** `<input type="date">` أصلي؛ لا react-day-picker ولا date-fns.
- **(ADM-03) Theme:** ألوان الهوية مطبّقة كـ tokens في `index.css` (+ `success`/`warning`/`info`). Dark mode بلا هوية بعد.
- **(ADM-03) Lint:** `react-refresh/only-export-components` موقوفة لـ `src/components/ui/**` فقط. `@dnd-kit/*` أُزيلت مع `data-table.tsx` القديم.
- **(ADM-04) Auth (PROPOSED):** جلسة Cookie httpOnly + `withCredentials`، لا Token في الواجهة، لا Refresh Flow؛ المعرّف بريد إلكتروني؛ Endpoints في `features/auth/api/auth.endpoints.ts`. بلا `VITE_API_BASE_URL` اللوحة مغلقة خلف الدخول وتعرض «الخدمة غير متصلة بعد».
- **(ADM-05) Contracts:** كل العقود PROPOSED في `docs/api-contracts/`. Pagination مؤقتاً `page/limit` + `meta.total` (س9). الحقول المالية للطلب غير معرّفة حتى الاتفاق (Contract 4). مسارات الـ Endpoints في التوثيق فقط حتى تأكيدها.
- **(2026-11-28) استثناء No Mock — Dev Preview:** جلسة دخول تجريبية في `npm run dev` فقط عبر `VITE_DEV_PREVIEW_ROLE` (+ `VITE_DEV_PREVIEW_PERMISSIONS`) في `.env.local`، مع شريط تحذير دائم، ومحذوفة من الـ Build. لا يشمل الاستثناء أي بيانات Domain.
- **(ADM-10) Orders table:** حالة الجدول في الـ URL؛ `useApiQuery` بدل مكتبة بيانات؛ تواريخ `ar-u-nu-latn`؛ `date_from/date_to` على تاريخ إنشاء الطلب (مقترح)؛ حقلا عرض PROVISIONAL `customer_name`/`grandma_name`.
- **(Stage 2) Status Flow:** في `src/features/orders/lib/status-flow.ts` (لا `shared/`، احتراماً لـ §5.1). `available_actions` من الـ Backend أولاً. سبب الرفض إلزامي والإلغاء اختياري حتى يحدد العقد. العروض المفلترة = إعداد فوق `OrdersPage`.
- **(Stage 3) عرض الطلبات المشترك:** قيم الأنواع والحالات وتسمياتها وشاراتها في `src/shared/order-display/` (تحتاجها الرئيسية وتقارير A)؛ منطق الطلبات باقٍ في `features/orders`. Dashboard Summary = `GET /admin/dashboard/stats` واحد. قيم تحقق مؤقتة: عملة ISO، مهل 1–720 ساعة، عمولة 0–100 بمنزلتين، لغات `ar`/`en`.
- **(2026-11-28) بيانات المعاينة:** استثناء مؤقت من §3.3 — انظر الملاحظة في §3.3 و`admin/src/preview/README.md`.
- **(2026-11-28) صلاحيات مخصصة لكل مدير (يغيّر ADM-31/32):** Super Admin يختار صلاحيات كل مدير فردياً من كتالوج مجمّع حسب القسم؛ لا يُشترط دور ثابت. الكتالوج المؤقت (`section.action`) في `src/app/config/permissions-config.ts` (معرّفات) + `permissions-labels.ts` (تسميات) + `permission-catalog.ts` (للواجهة). الـ Sidebar والمسارات والإجراءات تستخدم نفس المفاتيح (`requiredPermission` يقبل «أيٌّ من»). نموذج الإضافة: الاسم، البريد، كلمة المرور + تأكيدها (قاعدة مؤقتة: 8+ أحرف بحرف ورقم)، الصلاحيات. يمكن تفويض إدارة المدراء بصلاحيات `admins.*` (لا يعدّل المدير صلاحياته ولا يمنح ما لا يملكه)؛ باقي صفحات النظام لـ Super Admin فقط. صفحة «الأدوار والصلاحيات» **حُذفت** (قرار Farah، 2026-11-28): لا أدوار في النظام؛ الصلاحيات تُدار لكل مدير من «إدارة المدراء». القائمة الجانبية 16 عنصراً.
- **(ADM-02) مسارات Part A:** مقترحة (`/admin/products`…) وتحتاج موافقة A؛ المسار بلا صفحة يعرض «قيد الإنشاء».

## اقتراحات أولية تحتاج الموافقة

- استخدام `/admin/...` للمسارات.
- استخدام Theme Tokens للألوان الرسمية.
- إخفاء Sidebar items التي لا يملك المستخدم صلاحيتها.
- اعتماد `page/limit` مبدئياً إذا كان مناسباً للـ Backend.
- استخدام المكتبات المقترحة فقط بعد فحص الموجود وموافقة Farah.
- إبقاء Order Details وFiltered Orders داخل Orders Feature لتجنب Feature-to-Feature Imports.

---

# 16. Implementation Tasks

كل مهمة لها:
- Goal.
- Scope.
- Expected Result.
- Definition of Done.

لا تنفذ أكثر من مهمة واحدة في كل مرة.

## Stage 0 — Foundation & Contracts

### ADM-00 — Project Inspection

- [x] **Status:** Completed — 2026-11-27 — تفاصيل في `docs/PROGRESS.md`. لا تعديلات على الكود. Type Check ✅، Lint ❌ (8 أخطاء في ملفات shadcn المولّدة).

**الهدف:** فهم المشروع الحالي قبل التعديل.

المطلوب:
- فحص بنية المشروع.
- فحص `package.json`.
- فحص Lock File.
- تحديد Router المستخدم.
- تحديد UI libraries.
- تحديد shadcn blocks الموجودة.
- تحديد Theme الحالي.
- تحديد TypeScript configuration.
- تحديد طريقة تشغيل المشروع واختباره.

لا تنفذ تعديلات.

**المخرجات:**
- تقرير عن المشروع.
- المكتبات الموجودة.
- المكتبات الناقصة.
- التغييرات المقترحة.
- التعارضات مع الخطة.

### ADM-01 — Dashboard Layout

- [x] **Status:** Completed — 2026-11-27 — تفاصيل في `docs/PROGRESS.md`. RTL عبر `shadcn migrate rtl`، Data Router، `/admin`. Type Check ✅، Build ✅، Lint ❌ (ملفات shadcn المولّدة فقط).

**الهدف:** تجهيز Layout موحداً.

المطلوب:
- تكييف Dashboard Block الموجود.
- تكييف Sidebar.
- Header.
- Main Content.
- RTL.
- Responsive.
- Active Navigation.
- Dashboard Outlet.

**DoD:**
- Layout يعمل.
- Sidebar تعمل.
- Header يعمل.
- RTL صحيح.
- لا يوجد كسر في التصميم الجاهز.

### ADM-02 — Sidebar Configuration & Route Protection

- [x] **Status:** Completed — 2026-11-27 — تفاصيل في `docs/PROGRESS.md`. Sidebar كامل (17 عنصراً) + صلاحيات + Guards + 403. توصيل الـ Guards بالمسارات مؤجل إلى ADM-04. Type Check ✅، Build ✅.

المطلوب:
- Sidebar Config مركزي.
- Admin Navigation.
- Super Admin Navigation.
- Permission Metadata.
- Route Guard.
- Access Denied Page.
- Login Redirect.

لا تنشئ صفحات A.

### ADM-03 — Shared UI Components

- [x] **Status:** Completed — 2026-11-27 — تفاصيل في `docs/PROGRESS.md`. DataTable وStatusBadge وConfirmDialog وForm Fields وUI States + ألوان الهوية. Type Check ✅، Build ✅، Lint: خطأ واحد في ملف غير معروض.

المطلوب:
- DataTable.
- StatusBadge.
- ConfirmDialog.
- Form Helpers.
- Loading State.
- Empty State.
- Error State.
- Pagination/Search primitives عند الحاجة.

لا تضع Business Logic خاصاً بالطلبات في المكونات العامة.

### ADM-04 — Dashboard Auth

- [x] **Status:** Completed — 2026-11-27 — تفاصيل في `docs/PROGRESS.md`. Shared API Client، Auth Contract (PROPOSED، `docs/api-contracts/auth.md`)، `useAuth`، Login، Guards موصولة. الدخول الفعلي ينتظر Backend. Type Check ✅، Build ✅.

المطلوب:
- Login Page.
- Auth API Contract.
- Auth API Service.
- `useAuth()`.
- Logout.
- Protected Routes.
- 401 Handling.
- 403 Handling.

لا تخترع Token Flow غير متفق عليه.

### ADM-05 — Types & API Contracts

- [x] **Status:** Completed — 2026-11-27 — تفاصيل في `docs/PROGRESS.md`. Types للطلبات والتوصيل والشحن والمدراء والأدوار + Pagination/Errors، وعقود PROPOSED في `docs/api-contracts/`. الحقول المالية معلّقة (Contract 4). Part A لم تُبلَّغ بعد. Type Check ✅، Build ✅.

**هذه مهمة مبكرة ومهمة جداً.**

المطلوب:

1. Order Types.
2. Order Status Types.
3. Payment Status Types.
4. Order Extra Types.
5. DeliveryZone.
6. ShippingCountry.
7. Admin.
8. Role.
9. Permission.
10. User.
11. Address حسب ما يخص B.
12. API Request/Response Contracts.
13. Pagination Contract.

لا تنشئ Mock Data أو MSW.

ابدأ بـ Order Type واتفق مع A على الحقول التي تحتاجها تقارير مستحقات الجدّات.

لا تعتمد الحقول المالية دون اتفاق.

### ADM-06 — Router Integration

- [x] **Status:** Completed — 2026-11-27 — تفاصيل في `docs/PROGRESS.md`. مسارات B في `app/router/routes/part-b-routes.tsx`، ونقطة تكامل A في `part-a-routes.tsx` (Contract 8). Type Check ✅، Build ✅.

المطلوب:
- تسجيل Routes الخاصة بـ B.
- إضافة عناصر Sidebar الخاصة بـ B.
- إضافة نقاط التكامل المتفق عليها مع A.

لا تعِد كتابة Router بالكامل.

لا تعدل ملفات A دون موافقة.

### Checkpoint 0

- [ ] **Status (2026-11-27):** مكتمل تقنياً. معلّق على بندين خارجيين: اعتماد Order Types/العقود من الـ Backend، وإبلاغ A بعقد Order. التفاصيل في `docs/PROGRESS.md` (ADM-06).

يجب أن يكون:

- Layout جاهزاً.
- Auth جاهزاً من ناحية Contract وUI.
- Sidebar Configuration جاهزاً.
- Route Protection جاهزاً.
- Shared Components جاهزة.
- Order Types معتمدة.
- API Contracts موثقة.
- لا توجد Mock Data.
- A أُبلغت بعقد Order المتفق عليه.

---

## Stage 1 — Orders Foundation & Delivery

### ADM-10 — Unified Orders Table

- [x] **Status:** Completed — 2026-11-28 — تفاصيل في `docs/PROGRESS.md`. جدول موحد بحالة في الـ URL، فلاتر مجتمعة، ترتيب وترقيم من الخادم، Contract 5. مؤجل: فلتر الجدة (Endpoint من A) وعمود الإجمالي (Contract 4). Type Check ✅، Build ✅.

المطلوب:
- Orders Page.
- Search.
- Filters.
- Pagination.
- Status Badges.
- Order Type Indicators.
- Scheduled Indicator.
- Gift Indicator.
- Customer Query Filter.

لا تعرض بيانات وهمية.

### ADM-11 — Order Details

- [x] **Status:** Completed — 2026-11-28 — تفاصيل في `docs/PROGRESS.md`. أقسام مشروطة حسب النوع والجدولة والهدية، حالات تحميل/404/خطأ. بلا أسعار حتى Contract 4. Type Check ✅، Build ✅.

المطلوب:
- General Information.
- Customer Information.
- Items.
- Grandma Information.
- Delivery Information.
- Payment Information.
- Event Details.
- Gift Details.
- Scheduled Details.

اعرض الأقسام المناسبة فقط وفق نوع الطلب وخصائصه.

### ADM-12 — Delivery & Shipping Foundation

- [x] **Status:** Completed — 2026-11-28 — تفاصيل في `docs/PROGRESS.md`. تبويبان (محلي/خارجي)، إدارة المناطق والبلدان والشركات بصلاحية `delivery_settings`، خدمات API (PROPOSED). أيام/فترات التوصيل معلّقة (س12). Type Check ✅، Build ✅.

المطلوب:
- Local Delivery Page.
- International Shipping Page.
- Tabs.
- Delivery Zones API Contract.
- Shipping Countries API Contract.
- Shipping Companies API Contract.

### Checkpoint 1

- [x] **Status (2026-11-28):** مكتمل. معلّق خارجياً: تأكيد العقود، الحقول المالية (Contract 4)، فلتر الجدة (Endpoint من A)، أيام/فترات التوصيل (س12).

- Orders Table جاهز للربط.
- Order Details جاهز.
- Delivery & Shipping Structure جاهز.
- Filters جاهزة.
- Loading/Empty/Error States جاهزة.
- لا توجد بيانات وهمية.

---

## Stage 2 — Order Actions & Filtered Views

### ADM-20 — Order Actions & Status Flow

- [x] **Status:** Completed — 2026-11-28 — تفاصيل في `docs/PROGRESS.md` (Stage 2). إجراءات من `available_actions` أو `features/orders/lib/status-flow.ts`، عدّاد مهلة الدفع، إعادة تحميل بعد كل إجراء.

المطلوب:
- Approve.
- Reject.
- Reject Reason.
- Update Status.
- Cancel.
- Cancel Reason.
- Payment Deadline Display.
- Payment Countdown عند توفر البيانات.
- Available Actions حسب Backend Contract.

لا تنفذ Status Transition محلياً إذا لم يكن مسموحاً.

لا تحاكي الدفع.

### ADM-21 — Grandma Order Summary

- [x] **Status:** Completed — 2026-11-28 — ملخص بلا بيانات حساسة، نسخ وطباعة.

المطلوب:
- Generate Summary from Order Data.
- Copy Summary.
- Print Summary.
- Hide unnecessary sensitive data.

### ADM-22 — Filtered Orders Views

- [x] **Status:** Completed — 2026-11-28 — المجدولة والمناسبات والشحن والهدايا كعروض على نفس الجدول والـ API.

أنشئ:

- Scheduled Orders.
- Event Orders.
- Shipping Orders.
- Gift Orders.

كلها تعتمد على Orders Domain نفسه.

لا تنشئ API Services منفصلة مكررة إذا كانت Orders API تغطي البيانات المطلوبة.

### ADM-23 — Shipping Tracking

- [x] **Status:** Completed — 2026-11-28 — تسجيل الشحن (شركة + رقم تتبع إلزاميان) ثم في الطريق ثم تم التسليم.

المطلوب:
- Shipping Company.
- Tracking Number.
- Shipped.
- In Transit.
- Delivered.

الحقول مطلوبة وفق Backend Contract.

### Checkpoint 2

- [x] **Status (2026-11-28):** مكتمل. معلّق خارجياً: Endpoints وشكل `available_actions` (س10، س11)، إلزامية سبب الإلغاء، Contract 4.

- Order Details مكتملة.
- Actions جاهزة للربط.
- Status Flow موحد.
- Filtered Views جاهزة.
- Copy/Print Summary جاهز.
- Shipping Tracking جاهز.
- لا يوجد تكرار لبيانات Orders.

---

## Stage 3 — Dashboard Home & Super Admin

### ADM-30 — Dashboard Home

- [x] **Status:** Completed — 2026-11-28 — تفاصيل في `docs/PROGRESS.md` (Stage 3). Dashboard Summary API واحد (`docs/api-contracts/dashboard.md`)، أرقام A قابلة لـ `null`.

المطلوب:
- Statistics Cards.
- Orders Requiring Attention.
- Recent Orders.
- Upcoming Deliveries.
- Dashboard Summary API Contract.

نسق مع A للبيانات التي تملكها.

لا تحسب أرقاماً متضاربة محلياً.

### ADM-31 — Admin Management

- [x] **Status:** Completed — 2026-11-28 — قائمة، تفاصيل، إضافة، تعديل، تفعيل/إيقاف، تغيير الدور (مع حماية الذات).

المطلوب:
- Admins List.
- Admin Details.
- Add Admin.
- Edit Admin.
- Activate/Deactivate.
- Assign Role.

### ADM-32 — Roles & Permissions

- [x] **Status:** Completed — 2026-11-28 — ثم **حُذفت الصفحة بقرار Farah (2026-11-28)**: الصلاحيات المخصصة تُدار لكل مدير من «إدارة المدراء» (ADM-31)، فلم تعد الأدوار مطلوبة.

المطلوب:
- Roles List.
- Create Role.
- Edit Role.
- Role Details.
- Permission Matrix.
- Assign Permissions.
- Assign Role to Admin.

استخدم Permission Keys المعتمدة فقط.

### ADM-33 — System Settings

- [x] **Status:** Completed — 2026-11-28 — اسم المنصة، اللغة، العملة مع تحقق وحفظ/تراجع.

المطلوب:
- Settings Page.
- General Settings.
- Language/Currency إذا كانت مدعومة.
- Save/Cancel.
- Validation.

### ADM-34 — Payment Settings

- [x] **Status:** Completed — 2026-11-28 — طرق الدفع (تفعيل/إيقاف) ومهل الدفع؛ بلا مفاتيح سرية ولا تكامل وهمي.

المطلوب:
- Payment Methods.
- Enable/Disable.
- Payment Configuration.
- Payment Deadline Settings.

لا تنشئ Fake Payment Integration.

### ADM-35 — Commission

- [x] **Status:** Completed — 2026-11-28 — عرض وتحديث النسبة بتحقق وتأكيد؛ لا حساب للمستحقات.

المطلوب:
- Current Commission.
- Update Commission.
- Validation.
- Confirmation Dialog.
- API Integration.

نسق Contract مع A لتقرير المستحقات.

### ADM-36 — Activity Log

- [x] **Status:** Completed — 2026-11-28 — سجل للقراءة فقط مع بحث ونطاق تاريخ وترقيم وتفاصيل.

المطلوب:
- Activity List.
- Filters.
- Pagination.
- Activity Details.

الصفحة Read Only.

لا تنشئ Logs محلية وهمية.

### Checkpoint 3

- [x] **Status (2026-11-28):** مكتمل تقنياً. معلّق خارجياً: س5، س6، س7، س14، س16، س17، س18، وContract 6/7 مع A.

- Dashboard Home جاهزة.
- Super Admin Pages جاهزة.
- Admin Management جاهز.
- Roles & Permissions جاهزة.
- System Settings جاهزة.
- Payment Settings جاهزة.
- Commission جاهزة.
- Activity Log جاهز.
- صلاحيات الوصول مطبقة.

---

# 17. Definition of Done

لا تعتبر Feature مكتملة إلا عند تحقق التالي:

## Code

- TypeScript بدون أخطاء.
- لا يوجد `any` إلا مع تعليق يشرح ضرورة استخدامه.
- لا يوجد Dead Code.
- لا يوجد Unused Imports.
- لا يوجد Console Logs.
- لا يوجد تكرار غير مبرر.
- لا يوجد Feature-to-Feature Import.

## Architecture

- كل Feature تملك API Services الخاصة بها.
- Pages لا تستدعي API مباشرة.
- Shared يحتوي المكونات العامة فقط.
- لا توجد Business Rules مكررة.
- لا توجد Mock Data أو Fake Responses.

## UI

- RTL صحيح.
- Responsive.
- يستخدم Theme Tokens.
- يستخدم shadcn components المعتمدة.
- يتضمن Header Comments المطلوبة.
- حالات Loading/Empty/Error موجودة.

## Business Rules

- Order Status منفصل عن Payment Status.
- Order Type منفصل عن Scheduled/Gift.
- لا يوجد Status Transition غير مسموح.
- رفض الطلب يتطلب سبباً.
- إلغاء الطلب يعتمد على Backend.
- Payment Deadline من Backend.
- لا يتم تعديل الأسعار من الواجهة.
- لا يتم تأكيد الدفع من Admin يدوياً.
- لا توجد Grandma Accounts.

## Permissions

- Sidebar Visibility.
- Route Protection.
- Action Protection.
- Super Admin Full Access.
- Admin Restricted Access.

## Integration

- Contracts موثقة.
- A أُبلغت بالتغييرات المشتركة.
- لا توجد تعديلات غير مصرح بها في مجلدات A.
- PR واضح وصغير.
- الاختبارات موثقة.

---

# 18. Code Documentation Rules

كل Component / Hook / Page / API Service يجب أن يحتوي Header Comment باللغة الإنجليزية.

مثال Component:

```tsx
/**
 * @component OrdersTable
 * @feature orders
 * @purpose Displays the unified orders table.
 * @props Defines the table inputs and callbacks.
 * @data Receives orders through the orders feature hook.
 * @rules Does not implement order status transitions.
 * @uses DataTable, StatusBadge
 * @used-by OrdersPage, ScheduledOrdersPage
 * @spec concept.md §11
 */
```

مثال Hook:

```ts
/**
 * @hook useOrders
 * @feature orders
 * @purpose Provides orders data and query state.
 * @data Uses orders API service.
 * @rules Does not contain UI logic.
 * @uses orders.api.ts
 * @used-by OrdersPage
 */
```

مثال API Service:

```ts
/**
 * @service ordersApi
 * @feature orders
 * @purpose Handles orders-related backend requests.
 * @data Uses Order API contracts.
 * @rules Does not contain UI or presentation logic.
 * @used-by useOrders
 */
```

يجب أن يكون التعليق مطابقاً للوظيفة الفعلية للملف.

وجود Header Comment شرط من شروط اكتمال المهمة.

---

# 19. Git & Pull Requests

استخدم Branch مستقل لكل Feature أو مجموعة مهام مترابطة.

أمثلة:

```text
feature/dashboard-foundation
feature/dashboard-auth
feature/orders-contracts
feature/orders-table
feature/orders-details
feature/orders-actions
feature/filtered-orders
feature/delivery-shipping
feature/dashboard-home
feature/super-admin-admins
feature/super-admin-permissions
feature/super-admin-settings
feature/super-admin-activity
```

## Commit Convention

استخدم رسائل Commit باللغة الإنجليزية:

```text
feat(dashboard): add shared dashboard layout
feat(auth): implement admin login
feat(orders): add unified orders table
feat(orders): add order details page
feat(orders): implement order status actions
feat(delivery): add delivery zones management
feat(super-admin): add admin management
fix(orders): handle invalid status transition
refactor(shared): extract reusable data table
```

## Pull Request Rules

كل PR يجب أن يحتوي:

- Summary.
- Files Changed.
- API Contracts Added/Changed.
- UI Changes.
- Business Rules Implemented.
- How to Test.
- Known Limitations.

لا تدمج إلى Main قبل المراجعة.

لا تخلط تغييرات غير مرتبطة في PR واحد.

---

# 20. Rules for Working With Existing Code

- لا تعد كتابة ملفات كاملة إذا كان التعديل المحدد يكفي.
- لا تحذف كوداً موجوداً دون معرفة سبب وجوده.
- لا تعدل ملفات A.
- لا تعِد بناء Dashboard Block الموجود.
- لا تحذف Sidebar الجاهز.
- لا تعدل shadcn components يدوياً.
- لا تضف مكتبات دون موافقة.
- لا تغير إعدادات المشروع دون موافقة.
- لا تنشئ ملفات لمجرد أنها موجودة في مثال الخطة.
- افحص أول 25 سطراً من الملفات غير المرتبطة لفهم السياق، ولا تقرأ المشروع كله بلا داعٍ.
- اقرأ الملف كاملاً عندما تكون المهمة تتطلب تعديله أو فهم تفاصيله.
- إذا كان Graphify Report موجوداً، اقرأه قبل المهمة الكبيرة.
- بعد المهمة الكبيرة، أعد توليده وفق آلية المشروع إن كانت موجودة.

---

# 21. Testing & Verification

بعد كل مهمة:

1. افحص Scripts في `package.json`.
2. شغّل Type Check إذا كان متاحاً.
3. شغّل Lint إذا كان متاحاً.
4. شغّل Build إذا كان مناسباً.
5. لا تفترض أسماء Commands.
6. لا تضف Testing Library دون موافقة.
7. اختبر حالات Loading/Empty/Error.
8. اختبر RTL وResponsive.
9. اختبر الوصول حسب الصلاحيات.
10. اذكر الاختبارات التي لم تستطع تشغيلها وسبب ذلك.

لا تدّعِ نجاح الاختبار إذا لم يتم تشغيله.

---

# 22. Progress Tracking

بعد كل مهمة مكتملة:

- حدّث Checkbox المهمة في هذا الملف.
- أضف سطراً في Progress Log.
- اذكر الملفات المتأثرة.
- اذكر نتيجة Type Check/Lint/Build.
- اذكر أي Contract تم تغييره.
- اذكر أي نقطة تحتاج قراراً من Farah.

مثال:

```text
## Progress Log

- 2026-XX-XX — ADM-00 — Completed
  - Inspected project structure.
  - Confirmed installed dependencies.
  - No files modified.
  - No blockers.
```

لا تعتبر المهمة مكتملة لمجرد أن UI ظهر على الشاشة.

## Progress Log

- 2026-11-27 — ADM-00 — Completed
  - Inspected project structure, dependencies, blocks, router, theme, RTL.
  - No source files modified; created docs/PROGRESS.md and CLAUDE.md.
  - Type Check passed; Lint has 8 errors in shadcn-generated files; Build not run.
  - Decisions approved by Farah (see §15). Pending: Lint handling.
- 2026-11-27 — ADM-00.1 — Arabic Font — Completed
  - Replaced Inter with self-hosted Cairo Variable (package.json, lock, src/index.css).
  - Type Check and Build passed; Lint unchanged (8 pre-existing errors).
- 2026-11-27 — ADM-01 — Dashboard Layout — Completed
  - RTL via official `shadcn migrate rtl` + DirectionProvider; DashboardLayout with Outlet; Data Router under /admin.
  - Demo data removed (data.json, Acme, demo nav/user); Arabic empty home state.
  - Type Check and Build passed; Lint 9 errors in shadcn-generated files; browser-tested desktop + mobile.
- 2026-11-27 — ADM-02 — Sidebar Configuration & Route Protection — Completed
  - Full sidebar config (11 Admin + 6 Super Admin), provisional permission keys, access logic, usePermission.
  - RequireAuth/RequirePermission + 403 + Under Construction pages; guards wired in ADM-04.
  - Type Check and Build passed; no new Lint errors; browser + permission-logic tests passed.
- 2026-11-27 — ADM-03 — Shared UI Components — Completed
  - DataTable (TanStack v9, server-side sorting/pagination), StatusBadge, ConfirmDialog, form fields, Loading/Error/Empty states.
  - Brand theme tokens; removed demo data-table and @dnd-kit; ESLint rule scoped for components/ui; use-mobile fixed.
  - Type Check and Build passed; Lint 1 error (unused chart file); components browser-tested in a temporary harness.
- 2026-11-27 — ADM-04 — Dashboard Auth — Completed
  - Shared API client + ApiError, PROPOSED auth contract, AuthProvider/useAuth, Login page from login-01, guards wired, NavUser.
  - Type Check and Build passed; validation and error normalization tested; real login untested (no Backend).
- 2026-11-27 — ADM-05 — Types & API Contracts — Completed
  - Shared common/pagination/api-response types; orders, delivery-shipping, admins, roles types; PROPOSED contracts in docs/api-contracts/.
  - Financial order fields left undefined pending Contract 4; Part A not yet notified (needs Farah/team).
  - Type Check and Build passed; no code behavior changed.
- 2026-11-27 — ADM-06 — Router Integration — Completed
  - Part B section routes (orders details + filtered views, delivery tabs, super admin) and Part A integration file; route matching verified.
  - Checkpoint 0 technically complete; pending Backend approval of contracts and notifying Part A.
  - Note: ADM-07 / ADM-08 do not exist in this plan; next task is ADM-10.
- 2026-11-28 — Brand logo + Dev Preview mode (Farah requests) — Completed
- 2026-11-28 — ADM-10 — Unified Orders Table — Completed
  - URL-driven filters/search/sort/pagination, useApiQuery, status badges, type indicators; DataTable states moved outside the scroll area.
  - Added PROVISIONAL customer_name / grandma_name to Order (notify Part A). Grandma filter and totals pending.
- 2026-11-28 — ADM-11 — Order Details — Completed
  - Conditional sections by type/flags; loading / 404 / error; sections verified per order type in a temporary harness.
  - Type Check and Build passed for both; Lint unchanged (1 error in unused chart file).
- 2026-11-28 — ADM-12 — Delivery & Shipping Foundation — Completed
  - Two route-driven tabs; zones / countries / companies management via one ManagedListSection; edits gated by delivery_settings.
  - Checkpoint 1 complete (external items pending). Note: ADM-13 / ADM-14 do not exist; next task is ADM-20.
- 2026-11-28 — Stage 2 (ADM-20, ADM-21, ADM-22, ADM-23) — Completed
  - Order actions + status flow + payment countdown; grandma summary copy/print; 4 filtered views on one table; ship dialog.
  - Type Check and Build passed; logic and UI tested in preview + temporary harness; Checkpoint 2 complete.
- 2026-11-28 — Stage 3 (ADM-30 → ADM-36) — Completed
  - Dashboard home (summary contract), admins, roles + permission matrix, system / payment / commission settings, activity log.
  - Order display moved to shared/order-display; new shared FormDialog / SettingsCard / SettingsLoader.
  - Type Check and Build passed; pages and dialogs tested in preview + temporary harness; Checkpoint 3 complete (external items pending).
- 2026-11-28 — Update: Preview data + custom admin permissions — Completed
  - TEMPORARY local preview data in src/preview/ (dev-only switch per service, excluded from build).
  - Granular provisional permission catalog; per-admin custom permissions (create with password, edit permissions, delete); sidebar / routes / actions use the same keys; HomeGate.
  - Type Check and Build passed; preview + permission workflows browser-tested.

---

# 23. Final Expected Result

عند اكتمال Part B يجب أن يكون لدينا:

1. Dashboard Layout موحد.
2. Admin Login.
3. Authentication State.
4. Permission System.
5. Sidebar Configuration.
6. Shared UI Components.
7. Unified Orders Management.
8. Order Details.
9. Order Actions.
10. Status Flow.
11. Scheduled Orders View.
12. Event Orders View.
13. Shipping Orders View.
14. Gift Orders View.
15. Delivery Zones Management.
16. Shipping Countries Management.
17. Shipping Companies Management وفق Contract.
18. Shipping Tracking.
19. Dashboard Home.
20. Admin Management.
21. Roles & Permissions.
22. System Settings.
23. Payment Settings.
24. Commission Settings.
25. Activity Log.
26. API Types.
27. API Contracts.
28. API Services.
29. Integration Contracts with A.

كل ذلك دون:
- Mock Data.
- MSW.
- Fake API Responses.
- Duplicate Order Data.
- Duplicate Business Logic.
- Unauthorized changes to Part A Features.

---

# 24. Final Instructions to Claude

أنت تعمل على مشروع حقيقي قابل للتوسع، وليس مجرد مجموعة صفحات شكلية.

الأولوية هي:
1. احترام تقسيم المسؤوليات.
2. احترام Business Rules.
3. بناء Contracts واضحة.
4. تنظيم Architecture.
5. جودة UI.
6. سهولة الربط مع Backend.
7. عدم إدخال قرارات غير متفق عليها.

إذا واجهت معلومة ناقصة:
- لا تخترعها.
- لا تستنتج قراراً تجارياً من عندك.
- حدد ما هو غير واضح.
- اعرض اقتراحاً إن كان مفيداً.
- انتظر موافقة Farah.

**ابدأ فقط بـ ADM-00: Project Inspection.**

لا تبدأ بناء Layout أو أي Feature قبل إتمام الفحص، وعرض تقريرك، والحصول على الموافقة.

لا تنتقل إلى المهمة التالية إلا بعد إتمام المهمة الحالية ومراجعتها.

# 25. Official UI Source & shadcn/ui Blocks

## Official Source

المصدر الرسمي المعتمد لمكونات وبلوكات shadcn/ui هو:

https://github.com/shadcn-ui/ui

Documentation:
https://ui.shadcn.com/

لدينا Dashboard Block وLogin Block تم تنزيلهما مسبقاً من منظومة shadcn/ui.

### Mandatory Rules

1. اعتبر مستودع shadcn/ui المصدر المرجعي الرسمي للمكونات والبلوكات.
2. افحص البلوكات الموجودة فعلياً في المشروع قبل إنشاء أي شيء جديد.
3. لا تعِد بناء Dashboard Block أو Login Block من الصفر.
4. لا تحذف أو تستبدل Sidebar الموجودة في Dashboard Block.
5. عدّل البلوكات الموجودة لتتناسب مع هوية «مونة الجدّات» وRTL واحتياجات المشروع.
6. عند الحاجة إلى Component جديد من shadcn/ui، استخدم CLI:

   `npx shadcn@latest add <component-name>`

7. لا تنسخ مكونات shadcn يدوياً ولا تنشئ نسخاً مكررة منها.
8. لا تعدّل ملفات `components/ui` إلا ضمن حدود Theme Tokens المسموح بها.
9. لا تضف مكتبات خارج التقنيات المعتمدة دون موافقة Farah.
10. إذا لم يكن واضحاً مصدر Block موجود أو طريقة إضافته، افحص المشروع واسأل قبل استبداله.

---

# 26. Project Documentation & Context Persistence

يجب الحفاظ على ثلاثة ملفات توثيق أساسية:

## 26.1 IMPLEMENTATION_PLAN.md

هذا هو المرجع التنفيذي الأساسي.

يحتوي على:
- Project Scope.
- Architecture.
- Business Rules.
- Technical Constraints.
- Feature Ownership.
- API Contracts.
- Implementation Tasks.
- Definition of Done.
- Task Status.

بعد كل مهمة:
- حدّث حالة المهمة.
- ضع تاريخ الإنجاز.
- أضف ملاحظة مختصرة عن النتيجة.
- لا تحذف القرارات السابقة أو تغيّرها دون سبب وموافقة.

لا تكرر التفاصيل التنفيذية الطويلة هنا إذا كانت موثقة في PROGRESS.md.

## 26.2 CLAUDE.md

هذا الملف هو المرجع السريع الذي تستخدمه قبل العمل في أي جلسة جديدة.

إذا لم يكن موجوداً:
- أنشئه بعد فحص المشروع والاتفاق على القرارات الأساسية.
- اجعله مختصراً وواضحاً، ويفضل ألا يتجاوز 120 سطراً.
- يجب أن يبدأ السطر الأول بالتوجيه:

  `اقرأ IMPLEMENTATION_PLAN.md أولاً`

يحتوي على:
- وصف مختصر للمشروع.
- مسؤوليات Part B.
- التقنيات المعتمدة.
- بنية المشروع.
- أهم Architecture Rules.
- No Mock Data Policy.
- Feature Boundaries.
- RTL Rules.
- Git Safety Rules.
- روابط ملفات التوثيق الأساسية.
- آخر مهمة مكتملة.
- المهمة التالية المسموح بالعمل عليها.

### Updating CLAUDE.md

بعد كل مهمة مكتملة:

1. راجع إن كانت المهمة قد أضافت قراراً دائماً أو غيّرت قاعدة موجودة.
2. إذا ظهرت معلومة مهمة ستؤثر على المهام القادمة، حدّث CLAUDE.md.
3. حدّث آخر مهمة مكتملة والمهمة التالية.
4. لا تضف تفاصيل مؤقتة أو قائمة بجميع الملفات المعدّلة.
5. لا تنسخ IMPLEMENTATION_PLAN.md بالكامل إلى CLAUDE.md.
6. لا تحذف قراراً سابقاً لمجرد أن المهمة الجديدة انتهت.
7. إذا كان هناك تعارض بين الملفات، اتبع ترتيب الأولوية المحدد في IMPLEMENTATION_PLAN.md واطلب توضيح Farah عند الحاجة.

الهدف هو أن يبقى CLAUDE.md مرجعاً مختصراً ومحدثاً، وليس ملفاً يعاد بناؤه من الصفر بعد كل مهمة.

## 26.3 docs/PROGRESS.md

أنشئ ملفاً مستقلاً لتوثيق التنفيذ الفعلي.

بعد كل مهمة مكتملة، أضف سجلاً جديداً بالتنسيق التالي:

### Task: ADM-XX — Task Name

- **Date:** تاريخ التنفيذ.
- **Status:** Completed / Blocked / In Progress.
- **Goal:** الهدف من المهمة.
- **Implementation:** ما الذي تم تنفيذه فعلياً؟
- **Files Created:** الملفات الجديدة.
- **Files Modified:** الملفات المعدّلة.
- **Architecture Decisions:** القرارات التقنية التي اتخذت.
- **API Contracts:** العقود التي أضيفت أو تغيرت.
- **Business Rules:** القواعد التي تم تطبيقها.
- **Validation:** نتائج Type Check وLint وBuild.
- **Manual Testing:** ما الذي تم اختباره يدوياً؟
- **Remaining Issues:** ما الذي بقي أو يحتاج متابعة؟
- **Next Step:** المهمة التالية وفق الخطة.

### Important

- وثّق ما تم تنفيذه فعلياً فقط.
- لا تكتب أن API تم ربطها إذا لم تكن متوفرة.
- لا تكتب أن اختباراً نجح إذا لم يتم تشغيله.
- لا تعتبر مجرد إنشاء UI إنجازاً لعملية Backend غير موجودة.
- لا تحذف السجلات السابقة.
- أضف سجلاً جديداً لكل مهمة، ولا تستبدل السجل القديم.

---

# 27. Session Continuity Rules

عند بداية كل جلسة جديدة:

1. اقرأ `CLAUDE.md`.
2. اقرأ حالة المهام الحالية من `IMPLEMENTATION_PLAN.md`.
3. اقرأ آخر سجل أو السجلات ذات الصلة من `docs/PROGRESS.md`.
4. افحص الملفات التي ستحتاجها للمهمة الحالية فقط.
5. لا تعِد قراءة المشروع بالكامل إذا كان السياق موثقاً.
6. لا تعِد تنفيذ مهمة مكتملة.
7. لا تفترض أن المهمة مكتملة اعتماداً على CLAUDE.md فقط؛ تحقق من حالة المهمة والملفات المرتبطة بها.
8. إذا كان هناك تعارض بين التوثيق والكود، أبلغ Farah ولا تخمّن.
9. إذا كانت المهمة تعتمد على قرار سابق، ارجع إلى مصدر القرار الأصلي عند الحاجة.
10. لا تتجاهل `concept.md` عند تنفيذ Business Rules مرتبطة به.

### Documentation Update Order

بعد إكمال أي مهمة:

1. حدّث `docs/PROGRESS.md` بالتفاصيل.
2. حدّث حالة المهمة في `IMPLEMENTATION_PLAN.md`.
3. حدّث `CLAUDE.md` فقط إذا تغير السياق الدائم أو آخر مهمة/الخطوة التالية.

لا تعِد كتابة الملفات الثلاثة كاملة بعد كل مهمة؛ عدّل الأجزاء المطلوبة فقط.

---

# 28. Git & GitHub Safety Rules

**Claude is not authorized to publish changes without explicit approval from Farah.**

المسموح:

- فحص Git Status.
- فحص Branch الحالي.
- قراءة Git Diff.
- اقتراح أسماء Branches.
- اقتراح Commit Messages.
- تجهيز تغييرات المهمة محلياً.

غير المسموح دون موافقة صريحة:

- `git push`
- Push إلى أي Remote.
- إنشاء Pull Request.
- Merge.
- حذف Branch.
- Force Push.
- تغيير Remote Configuration.
- تعديل تاريخ Git.
- نشر أو رفع ملفات المشروع إلى GitHub.

### Commits

لا تنفذ `git commit` تلقائياً.

بعد إكمال المهمة:
- اعرض الملفات التي تغيرت.
- اعرض Git Diff Summary.
- اقترح Commit Message.
- انتظر موافقة Farah قبل إنشاء Commit إذا أرادت ذلك.

### Branches

لا تنتقل إلى Branch آخر ولا تنشئ Branch جديداً دون موافقة Farah.

إذا كانت المهمة تتطلب Branch جديداً، اقترح اسمه وانتظر الموافقة.

### Final Rule

لا تنفذ أي عملية تنشر تغييرات خارج الجهاز المحلي.

كل التعديلات تبقى محلية إلى أن توافق Farah صراحة على العملية المطلوبة.