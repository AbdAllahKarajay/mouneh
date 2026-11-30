# API Contract — Dashboard Summary (Contract 7)

> **Status: PROPOSED (Part B).** Types: `src/features/dashboard-home/types/dashboard.types.ts`.
> Code: `src/features/dashboard-home/api/dashboard.api.ts`. Spec: concept.md §11.1 · plan §11.

يعيد Endpoint واحد كل أرقام الصفحة الرئيسية حتى لا تحسب الواجهة أرقاماً متضاربة من عدة مصادر.

## `GET /admin/dashboard/stats`

```json
{
  "stats": {
    "total_orders": 0, "new_orders": 0, "preparing_orders": 0,
    "new_shipping_orders": 0, "new_event_orders": 0, "awaiting_payment_orders": 0,
    "active_subscriptions": null, "out_of_stock_products": null
  },
  "attention": {
    "pending_review": 0, "payment_deadline_soon": 0, "due_today": 0,
    "prepare_start_soon": 0, "out_of_stock_products": null
  },
  "recent_orders": [
    { "id": "", "order_number": "", "customer_name": "", "grandma_name": "",
      "order_type": "regular", "is_scheduled": false, "is_gift": false,
      "status": "pending", "created_at": "" }
  ],
  "upcoming_deliveries": [
    { "kind": "order | subscription_delivery", "id": "", "reference": "",
      "date_kind": "delivery | shipping | event", "date": "YYYY-MM-DD",
      "order_type": "regular", "customer_name": "" }
  ]
}
```

## Ownership

| الحقل | المالك |
|---|---|
| الطلبات (stats/attention/recent/upcoming orders) | Part B |
| `active_subscriptions`، تسليمات الاشتراكات في `upcoming_deliveries` | Part A (يُستهلك عبر هذا العقد) |
| `out_of_stock_products` | Part A |

قيمة `null` = غير متوفرة بعد، وتظهر «—» في الواجهة.

## Open points

- تعريف «تقترب مهلتها» و«يقترب بدء تحضيرها» (عدد الساعات/الأيام) يحدده الـ Backend.
- عدد عناصر `recent_orders` و`upcoming_deliveries` (مقترح: 5–10).
