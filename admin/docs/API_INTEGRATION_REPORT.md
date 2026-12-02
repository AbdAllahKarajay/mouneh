# تقرير ربط الـ API — Dashboard Part B

> التاريخ: 2026-12-02 · الفرع: `feat/admin-api-integration` · Swagger **v3.4.0** (تحديث 2026-12-03) · لا توجد بيانات دخول في هذا الملف.

## 1. ما الذي تحققت منه فعلاً

| الفحص | النتيجة |
|---|---|
| type-check (`npx tsc -p tsconfig.app.json --noEmit`) | ناجح |
| `npm run build` | ناجح (تحذير حجم chunk فقط) |
| `npm run lint` | خطأ واحد **قديم** في `components/chart-area-interactive.tsx` (غير معروض، ADM-30)؛ لا خطأ في الكود الجديد |
| متصفح + **خادم وهمي مؤقت خارج المشروع** | refresh واحد لثلاثة 401 متزامنة، فشل الـ refresh، logout، إلغاء الطلبات، الفلاتر والروابط، prefetch، 403/409/422، انقطاع الشبكة (محاكى) |
| **الباك الحقيقي** | **لم يُختبر.** لم يكن `VITE_API_BASE_URL` مضبوطاً. كل `TEST_SCENARIOS.md` يحتاج تجربة يدوية عليه |

الخادم الوهمي كتبته أنا، فهو يثبت سلوك الواجهة ولا يثبت أن الباك يطابق Swagger. لم أختبر في المتصفح: رفع الملفات، الشحنة، الاسترداد، حفظ صندوق، حفظ رسالة صوتية، إنشاء مدير، ومدير محدود الصلاحيات.

## 2. الـ endpoints المربوطة

كل المسارات نسبية إلى `VITE_API_BASE_URL` (تشمل `/api/v1`). مفاتيح الـ cache مكتوبة بـ `/` للاختصار، ومصدرها الوحيد `src/shared/lib/query/query-keys.ts`.

| # | Method | Path | الشاشة | الـ hook | Query key | staleTime | يُبطل | الصلاحية |
|---|---|---|---|---|---|---|---|---|
| 1 | POST | `/auth/login` | تسجيل الدخول | `useAuth.login` | — | — | مسح كل الـ cache | عام |
| 2 | POST | `/auth/refresh` | api-client (صامت) | `refreshSession` | — | — | — | عام |
| 3 | POST | `/auth/logout` | قائمة المستخدم | `useAuth.logout` | — | — | مسح كل الـ cache | مسجّل |
| 4 | GET | `/me` | عند الدخول وبعد 403 | `AuthProvider` | — (حالة الجلسة) | — | — | مسجّل |
| 5 | GET | `/admin/orders` | جدول الطلبات | `useOrders` | `orders/list/table/{params}` | 30 ث | — | orders.view |
| 6 | GET | `/admin/orders` | طلبات العميل داخل ملفه | `useCustomerOrders` | `orders/list/customer/{id}/{params}` | 30 ث | — | orders.view + customers.view_orders_subscriptions (واجهة) |
| 7 | GET | `/admin/orders/$ORDER_ID` | تفاصيل الطلب | `useOrderDetails` | `orders/detail/{id}` | 30 ث | — | orders.view |
| 8 | POST | `/admin/orders/$ORDER_ID/approve` | قبول | `useOrderActions.approve` | — | — | orders/detail/{id} + orders/list | orders.accept_reject |
| 9 | POST | `/admin/orders/$ORDER_ID/reject` | رفض | `useOrderActions.reject` | — | — | orders/detail/{id} + orders/list | orders.accept_reject |
| 10 | POST | `/admin/orders/$ORDER_ID/status` | تقدّم الحالة | `useOrderActions.advance` | — | — | orders/detail/{id} + orders/list | orders.update_status |
| 11 | POST | `/admin/orders/$ORDER_ID/cancel` | إلغاء | `useOrderActions.cancel` | — | — | orders/detail/{id} + orders/list | orders.cancel |
| 12 | PUT | `/admin/orders/$ORDER_ID/shipment` | شحنة | `useOrderActions.shipment` | — | — | orders/detail/{id} + orders/list | orders.manage_payment_shipping |
| 13 | PATCH | `/admin/orders/$ORDER_ID` | استلام النقد | `useOrderActions.markPaid` | — | — | orders/detail/{id} + orders/list | orders.manage_payment_shipping |
| 14 | PATCH | `/admin/orders/$ORDER_ID` | ملاحظة التوصيل | `useOrderActions.deliveryNote` | — | — | orders/detail/{id} + orders/list | orders.manage_payment_shipping |
| 15 | POST | `/admin/orders/$ORDER_ID/refunds` | استرداد | `useOrderActions.refund` | — | — | orders/detail/{id} + orders/list | orders.manage_payment_shipping |
| 16 | GET | `/admin/customers` | العملاء | `useCustomers` | `customers/list/{params}` | 30 ث | — | customers.view |
| 17 | GET | `/admin/customers/$CUSTOMER_ID` | ملف العميل | `useCustomerProfile` | `customers/detail/{id}` | 60 ث | — | customers.view |
| 18 | GET | `/admin/subscriptions` | اشتراكات العميل (قراءة) | `useCustomerSubscriptions` | `customers/subscriptions/{id}/{params}` | 60 ث | — | subscriptions.view + customers.view_orders_subscriptions (واجهة) |
| 19 | GET | `/admin/categories` | التصنيفات + نموذج الصندوق | `useCategories` | `categories` | 15 د | — | products.view أو products.create_edit |
| 20 | POST | `/admin/categories` | إضافة تصنيف | `useSaveCategory` | — | — | categories | products.create_edit |
| 21 | PUT | `/admin/categories/$CATEGORY_ID` | تعديل تصنيف | `useSaveCategory` | — | — | categories | products.create_edit |
| 22 | GET | `/admin/seasons` | المواسم + نموذج الصندوق | `useSeasons` | `seasons` | 15 د | — | products.view أو products.create_edit |
| 23 | POST | `/admin/seasons` | إضافة موسم | `useSaveSeason` | — | — | seasons | products.create_edit |
| 24 | PUT | `/admin/seasons/$SEASON_ID` | تعديل موسم | `useSaveSeason` | — | — | seasons | products.create_edit |
| 25 | GET | `/admin/products` | الصناديق | `useBoxes` | `boxes/list/{params}` | 30 ث | — | products.view |
| 26 | GET | `/admin/products` | محتويات الصندوق | `useGrandmaContent` | `grandmas/products/{id}` | 60 ث | — | products.view |
| 27 | GET | `/admin/products/$BOX_ID` | تعديل/صور الصندوق | `useBox` | `boxes/detail/{id}` | 60 ث (التعديل: دائماً طازج) | — | products.view |
| 28 | POST | `/admin/products` | إضافة صندوق | `useSaveBox` | — | — | boxes/list + grandmas/products/{id} | products.create_edit |
| 29 | PUT | `/admin/products/$BOX_ID` | تعديل صندوق | `useSaveBox` | — | — | boxes/list + boxes/detail/{id} + grandmas/products/{id} | products.create_edit |
| 30 | POST | `/admin/products/$BOX_ID/images` | إضافة صورة | `useBoxImages.add` | — | — | boxes/list + boxes/detail/{id} | products.create_edit |
| 31 | DELETE | `/admin/products/$BOX_ID/images/$IMAGE_ID` | حذف صورة | `useBoxImages.remove` | — | — | boxes/list + boxes/detail/{id} | products.create_edit |
| 32 | POST | `/admin/uploads/images` | رفع صورة | `useBoxImages.upload` | — | — | لا شيء | products.create_edit |
| 33 | POST | `/admin/uploads/audio` | رفع تسجيل | `useSaveVoiceMessage.upload` | — | — | لا شيء | grandmas.create_edit |
| 34 | GET | `/admin/grandmas` | فلتر الطلبات، الصناديق، الرسائل | `useGrandmaOptions` | `grandmas/options` | 10 د | — | grandmas.view |
| 35 | GET | `/admin/grandmas/$GRANDMA_ID/voice-messages` | الرسائل الصوتية | `useVoiceMessages` | `grandmas/voice-messages/{id}` | 60 ث | — | grandmas.view |
| 36 | POST | `/admin/grandmas/$GRANDMA_ID/voice-messages` | إضافة رسالة | `useSaveVoiceMessage` | — | — | grandmas/voice-messages/{id} | grandmas.create_edit |
| 37 | PUT | `/admin/voice-messages/$VOICE_ID` | تعديل رسالة | `useSaveVoiceMessage` | — | — | grandmas/voice-messages/{id} | grandmas.create_edit |
| 38 | GET | `/super-admin/admins` | المدراء | `useAdmins` | `admins/list/{params}` | 30 ث | — | super_admin |
| 39 | GET | `/super-admin/admins` | أسماء السجل | `useAdminOptions` | `admins/options` | 5 د | — | super_admin |
| 40 | POST | `/super-admin/admins` | إضافة مدير | `useSaveAdmin` | — | — | admins/list + admins/options | super_admin |
| 41 | PATCH | `/super-admin/admins/$ADMIN_ID` | تعديل بيانات مدير | `useSaveAdmin` | — | — | admins/list + admins/options | super_admin |
| 42 | PATCH | `/super-admin/admins/$ADMIN_ID` | تعطيل/تفعيل | `useToggleAdmin` | — | — | admins/list | super_admin |
| 43 | PUT | `/super-admin/admins/$ADMIN_ID/permissions` | صلاحيات مدير | `useReplacePermissions` | — | — | admins/list | super_admin |
| 44 | GET | `/super-admin/permissions` | كتالوج الصلاحيات | `usePermissionCatalog` | `permissions` | 30 د | — | super_admin |
| 45 | GET | `/super-admin/activity-logs` | سجل النشاطات | `useActivityLog` | `activity-log/{params}` | 0 | — | super_admin |

- الـ 409 على أي mutation يُبطل نفس المفاتيح، لأن المعروض صار قديماً.
- الإبطال يعيد جلب المعروض حالياً فقط؛ غير المعروض يُعلَّم stale ويُجلب عند فتحه.
- إجراء الطلب يكتب الطلب العائد من الباك في الـ cache فوراً ثم يتحقق بـ GET واحد.

## 3. على mock

لا شيء منذ 2026-12-03. `GET /admin/dashboard` صار على الباك وحُذف `src/preview/`. تقارير `/admin/reports/*` ملك A ولا كود لها عندي.

| Method | Path | الشاشة | الـ hook | Query key | staleTime | يُبطله | الصلاحية |
|---|---|---|---|---|---|---|---|
| GET | `/admin/dashboard` | الرئيسية | `useDashboardSummary` | `dashboard` | 30 ث | أي إجراء طلب | أي من `dashboard.view_*` |

```bash
curl -sS "$BASE_URL/admin/dashboard" -H "Authorization: Bearer $TOKEN"
```

## 4. تعارضات واختلافات

| # | الموضوع | الوضع المطبّق | مطلوب |
|---|---|---|---|
| 1 | قبول الشحن والمناسبات: concept يطلب موافقة بعد `PAID`، وSwagger يؤكد تلقائياً | نتبع الباك (قرارك B7) | — |
| 2 | رفض طلب مدفوع: concept `REFUNDED` تلقائياً، وSwagger استرداد يدوي جزئي لا يغيّر `paid` حتى يكتمل | زر الاسترداد للملغي `paid`، والباك يتحقق | حقل «المتبقي القابل للاسترداد» |
| 3 | `cancel_deadline` صار دائماً `null`، وconcept يذكر آخر موعد للإلغاء | السطر لا يظهر | تأكيد أن concept تغيّر |
| 4 | `payment_deadline` للطلبات | لا وجود له في Swagger للطلبات، وهو مطابق لـ concept (للاشتراكات فقط) | — |
| 5 | تاريخ العميل: concept بمفتاح واحد، والـ API بـ `orders.view`/`subscriptions.view` | لا نطلق الطلب إلا بالمفتاحين | B3 |
| 6 | العناوين | الباك يفرض `customers.view_addresses` ويعيد قائمة فارغة دونها (من قراءة كوده) | — |
| 7 | التصنيفات والمواسم والرسائل بلا `page`/`limit` | تصنيفات/مواسم: تقسيم محلي والصفحة في الـ URL (استثناء معتمد). الرسائل كلها | B16 |
| 8 | لا `q` للطلبات ولا للمدراء، والترتيب للطلبات فقط | لا فلترة محلية | B11، B23 |
| 9 | أعداد الطلبات والاشتراكات في قائمة العملاء | غير معروضة | B15 |
| 10 | التغليف، الأدوار، إدارة المناطق والبلدان | لا endpoints ولا شاشات | — |
| 11 | إنشاء منتج/صندوق | الباك يطلب `products.manage_price_stock` للإنشاء، و`products.manage_availability_publish` لغير المسودة ولتغيير التوفر والقنوات. الواجهة تعطّل الحقول وتخفي «إضافة»، والمنتقي يوضح ذلك. القائمة تحتاج `grandmas.view` | تأكيد القاعدة في concept |
| 15 | `Dashboard` في Swagger كل حقوله إلزامية، والباك يحذف الكتل غير المسموحة | الكتلة الغائبة لا تُعرض | تصحيح Swagger |
| 16 | ids العملاء والعناوين تصل أرقاماً، وSwagger يقول نصوص | تُحوّل في `customers.api.ts` | تصحيح الباك |
| 17 | CORS يسمح لـ 5173 فقط | proxy في Vite للتطوير | إضافة أصل الداشبورد قبل النشر |
| 18 | قائمة المدراء لا تعيد super_admin | السجل يضيف المستخدم الحالي من الجلسة | اسم المستخدم في السجل (B22) |
| 12 | `AdminOrder.payment_transactions` يعيد تعريف حقل `Order` | تحويل نوع صريح في `order-mappers.ts` | — |
| 13 | أسماء الحقول في `details[].field` غير مفصّلة لكل endpoint | افترضنا اسم حقل الـ body (`name`، `channels.shipping`)؛ غير المطابق يظهر أسفل النموذج | تأكيد من الباك |
| 14 | رفض حساب معطّل عند الـ refresh غير موثق (403) | نعامله كانتهاء جلسة | تأكيد |

ملاحظة قديمة لم أغيّرها: بعد logout، الدخول التالي يعود إلى آخر صفحة. إن كان مستخدماً آخر بلا صلاحيتها يرى صفحة 403، ولا تظهر له بيانات قديمة.

## 5. curl

```bash
export BASE_URL="https://YOUR-HOST/api/v1"
export PHONE=... PASSWORD=...      # لا تحفظها في ملف
export TOKEN=...                    # access_token من الأمر 1
export REFRESH_TOKEN=... ORDER_ID=... CUSTOMER_ID=... Q=...
export CATEGORY_ID=... SEASON_ID=... BOX_ID=... IMAGE_ID=... GRANDMA_ID=... VOICE_ID=...
export ADMIN_ID=... PERMISSION_ID=... NEW_PHONE=... NEW_PASSWORD=...
```
شغّليها في Git Bash. أوامر POST/PUT/PATCH/DELETE تغيّر بيانات حقيقية: استخدميها على بيانات تجربة. الأمر 2 يدوّر الـ refresh token؛ لا تستخدمي توكن المتصفح معه لأن إعادة استخدام القديم تُبطل الجلسة كلها.

#### 1. POST /auth/login — تسجيل الدخول
```bash
curl -sS -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"phone\":\"$PHONE\",\"password\":\"$PASSWORD\"}"
```
#### 2. POST /auth/refresh — api-client (صامت)
```bash
curl -sS -X POST "$BASE_URL/auth/refresh" \
  -H "Content-Type: application/json" \
  -d "{\"refresh_token\":\"$REFRESH_TOKEN\"}"
```
#### 3. POST /auth/logout — قائمة المستخدم
```bash
curl -sS -X POST "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"refresh_token\":\"$REFRESH_TOKEN\"}"
```
#### 4. GET /me — عند الدخول وبعد 403
```bash
curl -sS -X GET "$BASE_URL/me" \
  -H "Authorization: Bearer $TOKEN"
```
#### 5. GET /admin/orders — جدول الطلبات
```bash
curl -sS -X GET "$BASE_URL/admin/orders?page=1&limit=20&sort=created_at_desc&customer_id=$CUSTOMER_ID" \
  -H "Authorization: Bearer $TOKEN"
```
#### 6. GET /admin/orders — طلبات العميل داخل ملفه
```bash
curl -sS -X GET "$BASE_URL/admin/orders?customer_id=$CUSTOMER_ID&page=1&limit=5" \
  -H "Authorization: Bearer $TOKEN"
```
#### 7. GET /admin/orders/$ORDER_ID — تفاصيل الطلب
```bash
curl -sS -X GET "$BASE_URL/admin/orders/$ORDER_ID" \
  -H "Authorization: Bearer $TOKEN"
```
#### 8. POST /admin/orders/$ORDER_ID/approve — قبول
```bash
curl -sS -X POST "$BASE_URL/admin/orders/$ORDER_ID/approve" \
  -H "Authorization: Bearer $TOKEN"
```
#### 9. POST /admin/orders/$ORDER_ID/reject — رفض
```bash
curl -sS -X POST "$BASE_URL/admin/orders/$ORDER_ID/reject" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"reason\":\"test\"}"
```
#### 10. POST /admin/orders/$ORDER_ID/status — تقدّم الحالة
```bash
curl -sS -X POST "$BASE_URL/admin/orders/$ORDER_ID/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"status\":\"preparing\"}"
```
#### 11. POST /admin/orders/$ORDER_ID/cancel — إلغاء
```bash
curl -sS -X POST "$BASE_URL/admin/orders/$ORDER_ID/cancel" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"reason\":\"test\"}"
```
#### 12. PUT /admin/orders/$ORDER_ID/shipment — شحنة
```bash
curl -sS -X PUT "$BASE_URL/admin/orders/$ORDER_ID/shipment" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"tracking_number\":\"TEST-1\",\"shipping_company_name\":\"Aramex\"}"
```
#### 13. PATCH /admin/orders/$ORDER_ID — استلام النقد
```bash
curl -sS -X PATCH "$BASE_URL/admin/orders/$ORDER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"payment_status\":\"paid\"}"
```
#### 14. PATCH /admin/orders/$ORDER_ID — ملاحظة التوصيل
```bash
curl -sS -X PATCH "$BASE_URL/admin/orders/$ORDER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"delivery_responsible_note\":\"test\"}"
```
#### 15. POST /admin/orders/$ORDER_ID/refunds — استرداد
```bash
curl -sS -X POST "$BASE_URL/admin/orders/$ORDER_ID/refunds" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"amount\":1.00,\"reason\":\"test\"}"
```
#### 16. GET /admin/customers — العملاء
```bash
curl -sS -X GET "$BASE_URL/admin/customers?page=1&limit=20&q=$Q" \
  -H "Authorization: Bearer $TOKEN"
```
#### 17. GET /admin/customers/$CUSTOMER_ID — ملف العميل
```bash
curl -sS -X GET "$BASE_URL/admin/customers/$CUSTOMER_ID" \
  -H "Authorization: Bearer $TOKEN"
```
#### 18. GET /admin/subscriptions — اشتراكات العميل (قراءة)
```bash
curl -sS -X GET "$BASE_URL/admin/subscriptions?customer_id=$CUSTOMER_ID&page=1&limit=5" \
  -H "Authorization: Bearer $TOKEN"
```
#### 19. GET /admin/categories — التصنيفات + نموذج الصندوق
```bash
curl -sS -X GET "$BASE_URL/admin/categories" \
  -H "Authorization: Bearer $TOKEN"
```
#### 20. POST /admin/categories — إضافة تصنيف
```bash
curl -sS -X POST "$BASE_URL/admin/categories" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"test\",\"status\":\"hidden\",\"allows_shipping\":false}"
```
#### 21. PUT /admin/categories/$CATEGORY_ID — تعديل تصنيف
```bash
curl -sS -X PUT "$BASE_URL/admin/categories/$CATEGORY_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"test\",\"status\":\"hidden\",\"allows_shipping\":false}"
```
#### 22. GET /admin/seasons — المواسم + نموذج الصندوق
```bash
curl -sS -X GET "$BASE_URL/admin/seasons" \
  -H "Authorization: Bearer $TOKEN"
```
#### 23. POST /admin/seasons — إضافة موسم
```bash
curl -sS -X POST "$BASE_URL/admin/seasons" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"test\",\"start_date\":\"2027-01-01\",\"end_date\":\"2027-02-01\"}"
```
#### 24. PUT /admin/seasons/$SEASON_ID — تعديل موسم
```bash
curl -sS -X PUT "$BASE_URL/admin/seasons/$SEASON_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"test\",\"start_date\":\"2027-01-01\",\"end_date\":\"2027-02-01\"}"
```
#### 25. GET /admin/products — الصناديق
```bash
curl -sS -X GET "$BASE_URL/admin/products?is_box=true&page=1&limit=20" \
  -H "Authorization: Bearer $TOKEN"
```
#### 26. GET /admin/products — محتويات الصندوق
```bash
curl -sS -X GET "$BASE_URL/admin/products?is_box=false&grandma_id=$GRANDMA_ID&page=1&limit=100" \
  -H "Authorization: Bearer $TOKEN"
```
#### 27. GET /admin/products/$BOX_ID — تعديل/صور الصندوق
```bash
curl -sS -X GET "$BASE_URL/admin/products/$BOX_ID" \
  -H "Authorization: Bearer $TOKEN"
```
#### 28. POST /admin/products — إضافة صندوق
```bash
curl -sS -X POST "$BASE_URL/admin/products" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"grandma_id\":\"$GRANDMA_ID\",\"category_id\":\"$CATEGORY_ID\",\"name\":\"test\",\"price\":10,\"sale_unit\":\"صندوق\",\"status\":\"draft\",\"fulfillment_type\":\"ready\",\"stock\":1,\"allow_scheduling\":false,\"channels\":{\"regular\":true,\"shipping\":false,\"event\":false},\"box\":{\"items\":[{\"item_name\":\"test\",\"quantity\":1}]}}"
```
#### 29. PUT /admin/products/$BOX_ID — تعديل صندوق
```bash
curl -sS -X PUT "$BASE_URL/admin/products/$BOX_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"grandma_id\":\"$GRANDMA_ID\",\"category_id\":\"$CATEGORY_ID\",\"name\":\"test\",\"price\":10,\"sale_unit\":\"صندوق\",\"status\":\"draft\",\"fulfillment_type\":\"ready\",\"stock\":1,\"allow_scheduling\":false,\"channels\":{\"regular\":true,\"shipping\":false,\"event\":false},\"box\":{\"items\":[{\"item_name\":\"test\",\"quantity\":1}]}}"
```
#### 30. POST /admin/products/$BOX_ID/images — إضافة صورة
```bash
curl -sS -X POST "$BASE_URL/admin/products/$BOX_ID/images" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"image_url\":\"https://example.com/a.jpg\"}"
```
#### 31. DELETE /admin/products/$BOX_ID/images/$IMAGE_ID — حذف صورة
```bash
curl -sS -X DELETE "$BASE_URL/admin/products/$BOX_ID/images/$IMAGE_ID" \
  -H "Authorization: Bearer $TOKEN"
```
#### 32. POST /admin/uploads/images — رفع صورة
```bash
curl -sS -X POST "$BASE_URL/admin/uploads/images" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@image.jpg"
```
#### 33. POST /admin/uploads/audio — رفع تسجيل
```bash
curl -sS -X POST "$BASE_URL/admin/uploads/audio" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@audio.mp3"
```
#### 34. GET /admin/grandmas — فلتر الطلبات، الصناديق، الرسائل
```bash
curl -sS -X GET "$BASE_URL/admin/grandmas?page=1&limit=100" \
  -H "Authorization: Bearer $TOKEN"
```
#### 35. GET /admin/grandmas/$GRANDMA_ID/voice-messages — الرسائل الصوتية
```bash
curl -sS -X GET "$BASE_URL/admin/grandmas/$GRANDMA_ID/voice-messages" \
  -H "Authorization: Bearer $TOKEN"
```
#### 36. POST /admin/grandmas/$GRANDMA_ID/voice-messages — إضافة رسالة
```bash
curl -sS -X POST "$BASE_URL/admin/grandmas/$GRANDMA_ID/voice-messages" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"audio_url\":\"https://example.com/a.mp3\",\"title\":\"test\",\"status\":\"inactive\"}"
```
#### 37. PUT /admin/voice-messages/$VOICE_ID — تعديل رسالة
```bash
curl -sS -X PUT "$BASE_URL/admin/voice-messages/$VOICE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"audio_url\":\"https://example.com/a.mp3\",\"title\":\"test\",\"status\":\"inactive\"}"
```
#### 38. GET /super-admin/admins — المدراء
```bash
curl -sS -X GET "$BASE_URL/super-admin/admins?page=1&limit=20&status=active" \
  -H "Authorization: Bearer $TOKEN"
```
#### 39. GET /super-admin/admins — أسماء السجل
```bash
curl -sS -X GET "$BASE_URL/super-admin/admins?page=1&limit=100" \
  -H "Authorization: Bearer $TOKEN"
```
#### 40. POST /super-admin/admins — إضافة مدير
```bash
curl -sS -X POST "$BASE_URL/super-admin/admins" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"first_name\":\"Test\",\"last_name\":\"Admin\",\"phone\":\"$NEW_PHONE\",\"password\":\"$NEW_PASSWORD\",\"permission_ids\":[\"$PERMISSION_ID\"]}"
```
#### 41. PATCH /super-admin/admins/$ADMIN_ID — تعديل بيانات مدير
```bash
curl -sS -X PATCH "$BASE_URL/super-admin/admins/$ADMIN_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"first_name\":\"Test\"}"
```
#### 42. PATCH /super-admin/admins/$ADMIN_ID — تعطيل/تفعيل
```bash
curl -sS -X PATCH "$BASE_URL/super-admin/admins/$ADMIN_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"status\":\"disabled\"}"
```
#### 43. PUT /super-admin/admins/$ADMIN_ID/permissions — صلاحيات مدير
```bash
curl -sS -X PUT "$BASE_URL/super-admin/admins/$ADMIN_ID/permissions" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"permission_ids\":[\"$PERMISSION_ID\"]}"
```
#### 44. GET /super-admin/permissions — كتالوج الصلاحيات
```bash
curl -sS -X GET "$BASE_URL/super-admin/permissions" \
  -H "Authorization: Bearer $TOKEN"
```
#### 45. GET /super-admin/activity-logs — سجل النشاطات
```bash
curl -sS -X GET "$BASE_URL/super-admin/activity-logs?page=1&limit=20" \
  -H "Authorization: Bearer $TOKEN"
```
