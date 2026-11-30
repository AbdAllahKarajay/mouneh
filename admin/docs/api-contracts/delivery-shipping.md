# API Contract — Delivery & Shipping

> **Status: PROPOSED (Part B).** Types: `src/features/delivery-shipping/types/delivery-shipping.types.ts`.
> Spec: concept.md §9، §16 · IMPLEMENTATION_PLAN §10.
> تعديل هذه الإعدادات يحتاج صلاحية «إعدادات الشحن والتوصيل» (`delivery_settings` مؤقتاً)،
> منفصلة عن عرض الطلبات.

## Entities

| Entity | Fields | Source |
|---|---|---|
| DeliveryZone | `id`، `name`، `fee`، `active` | concept §16 (`id` PROVISIONAL) |
| ShippingCountry | `id`، `name`، `fee`، `active` | concept §16 (`id` PROVISIONAL) |
| ShippingCompany | `id`، `name`، `active` | الحد الأدنى — **Q13 مفتوح** (بيانات التواصل غير مفترضة) |

`fee`: قيمة من الـ Backend، صيغتها معلّقة (انظر README → Money).

## Endpoints (PROPOSED)

| Operation | Method & Path | Request | Response |
|---|---|---|---|
| List zones | `GET /admin/delivery-zones` | `page`, `limit`, `search?`, `active?` | `PaginatedResponse<DeliveryZone>` |
| Create zone | `POST /admin/delivery-zones` | `DeliveryZoneInput` | `DeliveryZone` |
| Update zone | `PUT /admin/delivery-zones/:id` | `DeliveryZoneInput` | `DeliveryZone` |
| Activate / deactivate | `PATCH /admin/delivery-zones/:id/active` | `{ active }` | `DeliveryZone` |
| List countries | `GET /admin/shipping-countries` | `page`, `limit`, `search?`, `active?` | `PaginatedResponse<ShippingCountry>` |
| Create country | `POST /admin/shipping-countries` | `ShippingCountryInput` | `ShippingCountry` |
| Update country | `PUT /admin/shipping-countries/:id` | `ShippingCountryInput` | `ShippingCountry` |
| Activate / deactivate | `PATCH /admin/shipping-countries/:id/active` | `{ active }` | `ShippingCountry` |
| List companies | `GET /admin/shipping-companies` | `page`, `limit` | `PaginatedResponse<ShippingCompany>` |
| Create / update company | `POST /admin/shipping-companies` · `PUT /admin/shipping-companies/:id` | `ShippingCompanyInput` | `ShippingCompany` |
| Activate / deactivate | `PATCH /admin/shipping-companies/:id/active` | `{ active }` | `ShippingCompany` |

Code: `src/features/delivery-shipping/api/` (`delivery-shipping.endpoints.ts`، `delivery.api.ts`، `shipping.api.ts`) — ADM-12.

## Not typed yet (Q12)

أيام التوصيل، فترات التوصيل، أيام الإجازة، الحد الأدنى للتجهيز (concept §9.1). تُعرَّف بعد
الاتفاق على العقد؛ لا Schema مخترعة.

## Rules

- لا «طلبات توصيل» منفصلة ولا حالات توصيل مستقلة؛ حالة الطلب هي المرجع (concept §9.1).
- لا دور سائق في النسخة الأولى.
- عند `shipped` يجب توفر شركة الشحن ورقم التتبع (orders.md → Ship).
