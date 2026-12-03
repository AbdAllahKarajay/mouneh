import { http, HttpResponse, type PathParams } from "msw"
import type { Schemas } from "@/api/contract"
import { findBox } from "@/features/box-detail/data"
import { todayInDamascus } from "@/features/subscriptions/data"
import { ASSETS } from "@/lib/assets"
import { mockAccount } from "./auth"
import { MOCK_PRODUCTS, withAbsoluteProductImages } from "./data/products"
import { addresses, methods, missing, mockError, nextId, paginate, subscriptions, timestamp, unauthorized, zones } from "./support"

const catalogBox = MOCK_PRODUCTS.find((product) => product.id === "2")!
const boxDetail = findBox("mouneh-shami-box")!
const box: Schemas["Product"] = {
  ...catalogBox,
  images: [
    { id: "21", image_url: ASSETS.subscriptionBox },
    ...[boxDetail.images[2], boxDetail.images[1], boxDetail.images[3]].map((image, index) => ({
      id: String(22 + index), image_url: image.src,
    })),
  ],
}
const defaults = { grandma: box.grandma, box, image_url: ASSETS.subscriptionBox, price: 450000, deliveries_count: 4, availability_status: "active" } as const
const plans: Schemas["SubscriptionPlan"][] = [
  { ...defaults, id: "1", plan_type: "weekly", name: "صندوق مونة الشام", duration_days: 28 },
  { ...defaults, id: "2", plan_type: "seasonal", name: "صندوق خيرات الشام", duration_days: 365 },
]

function withPlanMedia(plan: Schemas["SubscriptionPlan"], url: string): Schemas["SubscriptionPlan"] {
  return {
    ...plan,
    image_url: plan.image_url ? new URL(plan.image_url, url).href : plan.image_url,
    box: withAbsoluteProductImages(plan.box, url),
  }
}

export const subscriptionsHandlers = [
  http.get("/api/v1/subscription-plans", ({ request }) => {
    const params = new URL(request.url).searchParams
    const type = params.get("plan_type")
    const grandmaId = params.get("grandma_id")
    return HttpResponse.json<Schemas["SubscriptionPlanPage"]>(paginate(plans.filter((plan) =>
      (!type || type === plan.plan_type) && (!grandmaId || grandmaId === plan.grandma.id))
      .map((plan) => withPlanMedia(plan, request.url)), request.url))
  }),
  http.get<{ planId: string }>("/api/v1/subscription-plans/:planId", ({ params, request }) => {
    const plan = plans.find(({ id }) => id === params.planId)
    return plan ? HttpResponse.json(withPlanMedia(plan, request.url)) : missing()
  }),
  http.get<PathParams, never, Schemas["SubscriptionPage"] | Schemas["ErrorResponse"]>("/api/v1/subscriptions", ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const status = new URL(request.url).searchParams.get("status")
    const list = [...subscriptions.values()].filter((item) => item.customer_id === account.user.id && (!status || item.status === status))
    return HttpResponse.json<Schemas["SubscriptionPage"]>(paginate(list, request.url))
  }),
  http.post<PathParams, Schemas["CreateSubscriptionRequest"]>("/api/v1/subscriptions", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const body = await request.json()
    const plan = plans.find(({ id }) => id === body.plan_id)
    const address = addresses.get(account.user.id)?.find(({ id }) => id === body.address_id)
    const method = methods.find(({ id, type, is_active }) => id === body.payment_method_id && type === "electronic" && is_active)
    if (!plan || !address) return missing()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.start_date) || body.start_date < todayInDamascus()) {
      return mockError(422, "VALIDATION_ERROR", "تاريخ بداية الاشتراك غير صالح.", "start_date")
    }
    if (body.payment_method_id && !method) return mockError(422, "VALIDATION_ERROR", "طريقة الدفع غير متاحة.", "payment_method_id")
    const zone = zones.find(({ id, is_active }) => id === address.delivery_zone_id && is_active)
    if (!zone) return mockError(422, "VALIDATION_ERROR", "عنوان الاشتراك خارج مناطق التوصيل.", "address_id")
    const now = timestamp()
    const fee = plan.deliveries_count * zone.fee
    const subscription: Schemas["Subscription"] = {
      id: nextId(), plan: withPlanMedia(plan, request.url), customer_id: account.user.id, address,
      status: "pending_payment", start_date: body.start_date, payment_method: method ?? null,
      payment_deadline: new Date(Date.parse(now) + 24 * 60 * 60 * 1000).toISOString(),
      subtotal: plan.price, fee_amount: fee, total_price: plan.price + fee, created_at: now, updated_at: now,
      deliveries: [], cancellation_requests: [], payment_transactions: [], refunds: [],
    }
    subscriptions.set(subscription.id, subscription)
    return HttpResponse.json(subscription, { status: 201, headers: { Location: "/api/v1/subscriptions/" + subscription.id } })
  }),
  http.get<{ subscriptionId: string }>("/api/v1/subscriptions/:subscriptionId", ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const subscription = subscriptions.get(params.subscriptionId)
    return subscription?.customer_id === account.user.id ? HttpResponse.json(subscription) : missing()
  }),
  http.post<{ subscriptionId: string }, Schemas["OptionalReasonRequest"]>("/api/v1/subscriptions/:subscriptionId/cancellation-requests", async ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const subscription = subscriptions.get(params.subscriptionId)
    if (subscription?.customer_id !== account.user.id) return missing()
    if (subscription.status === "cancelled" || subscription.status === "completed" ||
      subscription.cancellation_requests?.some(({ status }) => status === "pending")) {
      return mockError(409, "INVALID_TRANSITION", "لا يمكن طلب الإلغاء الآن.")
    }
    const body = await request.json().catch(() => undefined)
    const cancellation: Schemas["SubscriptionCancellationRequest"] = {
      id: nextId(), subscription_id: subscription.id, requested_at: timestamp(), reason: body?.reason ?? null, status: "pending",
    }
    subscription.cancellation_requests = [...(subscription.cancellation_requests ?? []), cancellation]
    return HttpResponse.json(cancellation, { status: 201 })
  }),
]
