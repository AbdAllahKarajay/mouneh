import { delay, http, HttpResponse } from "msw"
import type { PathParams } from "msw"
import type { components } from "@/api/schema"
import { findBox } from "@/features/box-detail/data"
import { DELIVERY_FEE_PER_DELIVERY, EXAMPLE_ADDRESSES, todayInDamascus } from "@/features/subscriptions/data"
import { ASSETS } from "@/lib/assets"
import { MOCK_PRODUCTS } from "@/mocks/data/products"

type Schemas = components["schemas"]

const catalogBox = MOCK_PRODUCTS.find((product) => product.id === "mouneh-shami-box")!
const boxDetail = findBox(catalogBox.id)!
const grandma = { id: "1", name: "أم أحمد" }

const box: Schemas["Product"] = {
  ...catalogBox,
  grandma,
  images: [
    { id: catalogBox.id + "-cover", image_url: ASSETS.subscriptionBox },
    ...[boxDetail.images[2], boxDetail.images[1], boxDetail.images[3]].map((image, index) => ({
      id: catalogBox.id + "-" + index,
      image_url: image.src,
    })),
  ],
  box: {
    items: boxDetail.contents.map((item) => ({ id: item.id, item_name: item.name, quantity: 1 })),
  },
}

const planDefaults = {
  grandma,
  box,
  image_url: "/images/weekly-sham-box.png",
  price: 450000,
  deliveries_count: 4,
  availability_status: "active",
} as const

const plans: Schemas["SubscriptionPlan"][] = [
  { ...planDefaults, id: "weekly-1", plan_type: "weekly", name: "صندوق مونة الشام", duration_days: 28 },
  { ...planDefaults, id: "sham", plan_type: "seasonal", name: "صندوق خيرات الشام", duration_days: 365 },
]

const paymentMethods: Schemas["PaymentMethod"][] = [
  { id: "electronic", name: "الدفع الإلكتروني", type: "electronic", is_active: true },
]

const subscriptions = new Map<string, Schemas["Subscription"]>()
const payments = new Map<string, Schemas["PaymentTransaction"]>()

function error(status: number, code: string, message: string) {
  return HttpResponse.json<Schemas["ErrorResponse"]>({ error: { code, message } }, { status })
}

export const subscriptionsHandlers = [
  http.get<PathParams, never, Schemas["SubscriptionPlanPage"] | Schemas["ErrorResponse"]>("/api/v1/subscription-plans", async ({ request }) => {
    await delay(300)
    const params = new URL(request.url).searchParams
    const type = params.get("plan_type")
    const grandmaId = params.get("grandma_id")
    const page = Number(params.get("page") ?? 1)
    const limit = Number(params.get("limit") ?? 20)
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      return error(422, "VALIDATION_ERROR", "رقم الصفحة أو حجمها غير صالح.")
    }
    const matches = plans.filter((plan) => (!type || type === plan.plan_type) && (!grandmaId || grandmaId === plan.grandma.id))
    const start = (page - 1) * limit
    return HttpResponse.json<Schemas["SubscriptionPlanPage"]>({
      data: matches.slice(start, start + limit),
      meta: { page, limit, total: matches.length, total_pages: Math.max(1, Math.ceil(matches.length / limit)) },
    })
  }),

  http.get<{ planId: string }, never, Schemas["SubscriptionPlan"] | Schemas["ErrorResponse"]>("/api/v1/subscription-plans/:planId", async ({ params }) => {
    await delay(300)
    const plan = plans.find((item) => item.id === params.planId)
    return plan ? HttpResponse.json(plan) : error(404, "NOT_FOUND", "خطة الاشتراك غير موجودة.")
  }),

  http.get("/api/v1/payment-methods", async () => {
    await delay(300)
    return HttpResponse.json(paymentMethods)
  }),

  http.post<PathParams, Schemas["CreateSubscriptionRequest"], Schemas["Subscription"] | Schemas["ErrorResponse"]>("/api/v1/subscriptions", async ({ request }) => {
    await delay(300)
    const body = await request.json()
    if (!body) return error(422, "VALIDATION_ERROR", "بيانات الاشتراك غير صالحة.")
    const plan = plans.find((item) => item.id === body.plan_id)
    const address = EXAMPLE_ADDRESSES.find((item) => item.id === body.address_id)
    const method = paymentMethods.find((item) => item.id === body.payment_method_id)
    if (!plan || !address) return error(404, "NOT_FOUND", "خطة الاشتراك أو عنوان التوصيل غير موجود.")
    const date = new Date(body.start_date)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.start_date) || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== body.start_date || body.start_date < todayInDamascus()) {
      return error(422, "VALIDATION_ERROR", "تاريخ بداية الاشتراك غير صالح.")
    }
    if (body.payment_method_id !== undefined && !method) {
      return error(422, "VALIDATION_ERROR", "طريقة الدفع غير متاحة.")
    }

    const now = new Date().toISOString()
    const fee = plan.deliveries_count * DELIVERY_FEE_PER_DELIVERY
    const [city, ...street] = address.label.split("، ")
    const subscription: Schemas["Subscription"] = {
      id: crypto.randomUUID(),
      plan,
      customer_id: "mock-customer",
      address: {
        id: address.id,
        city,
        street: street.join("، "),
        phone: "+963900000000",
        delivery_zone_id: "damascus",
        is_default: address.id === EXAMPLE_ADDRESSES[0].id,
        created_at: now,
        updated_at: now,
      },
      status: "pending_payment",
      start_date: body.start_date,
      payment_method: method ?? null,
      payment_deadline: new Date(Date.parse(now) + 24 * 60 * 60 * 1000).toISOString(),
      subtotal: plan.price,
      fee_amount: fee,
      total_price: plan.price + fee,
      created_at: now,
      updated_at: now,
    }
    subscriptions.set(subscription.id, subscription)
    return HttpResponse.json(subscription, { status: 201 })
  }),

  http.post<PathParams, Schemas["CreatePaymentRequest"], Schemas["PaymentInitiation"] | Schemas["ErrorResponse"]>("/api/v1/payments", async ({ request }) => {
    await delay(300)
    const body = await request.json()
    if (!body?.subscription_id || body.order_id != null) {
      return error(422, "VALIDATION_ERROR", "اختر اشتراكاً لبدء الدفع.")
    }
    const subscription = subscriptions.get(body.subscription_id)
    if (!subscription) return error(404, "NOT_FOUND", "الاشتراك غير موجود.")
    if (subscription.status !== "pending_payment") {
      return error(409, "INVALID_TRANSITION", "الاشتراك غير متاح للدفع حالياً.")
    }
    if (subscription.payment_deadline && Date.parse(subscription.payment_deadline) <= Date.now()) {
      return error(409, "INVALID_TRANSITION", "انتهت مهلة الدفع لهذا الاشتراك.")
    }
    const method = paymentMethods.find((item) => item.id === body.payment_method_id && item.type === "electronic" && item.is_active)
    if (!method) return error(422, "VALIDATION_ERROR", "طريقة الدفع غير متاحة.")

    const existing = payments.get(subscription.id)
    if (existing && existing.payment_method_id !== method.id) {
      return error(409, "INVALID_TRANSITION", "توجد معاملة دفع لهذا الاشتراك بالفعل.")
    }
    const now = new Date().toISOString()
    const transaction: Schemas["PaymentTransaction"] = existing ?? {
      id: crypto.randomUUID(),
      subscription_id: subscription.id,
      payment_method_id: method.id,
      amount: subscription.total_price,
      status: "pending",
      created_at: now,
      updated_at: now,
    }
    payments.set(subscription.id, transaction)
    return HttpResponse.json<Schemas["PaymentInitiation"]>({ transaction }, { status: 201 })
  }),
]
