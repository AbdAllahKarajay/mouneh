/**
 * @module features/my-subscriptions/mocks/handlers
 * @purpose MSW handlers for GET /subscriptions, GET /subscriptions/{id} and the cancellation request (dev only).
 * @rules 7 weekly active (25%) · 8 seasonal active (75%) · 9 pending payment · 6 completed · 5 cancelled.
 *        A's handlers keep POST /subscriptions and plans; a subscription created there does not appear here.
 *        Like the API, the list omits deliveries and cancellation requests.
 * @used-by src/mocks/handlers.ts
 * @spec swagger Subscriptions
 */
import { delay, http, HttpResponse } from "msw"
import { MOCK_PRODUCTS } from "@/mocks/data/products"
import { mockAddresses } from "@/shared/address/mock-data"
import { addDays, today } from "@/shared/lib/format"
import type { Subscription, SubscriptionDeliveryStatus, SubscriptionStatus } from "@/shared/types/api"

const API = "/api/v1"
const box = {
  ...MOCK_PRODUCTS.find((p) => p.is_box)!,
  box: {
    items: [
      { id: "i1", item_name: "مكدوس بلدي", quantity: 1 },
      { id: "i2", item_name: "مربى مشمش", quantity: 2 },
      { id: "i3", item_name: "زيتون أسود", quantity: 1 },
    ],
  },
}

type Seed = { id: string; type: "weekly" | "seasonal"; name: string; image: string; status: SubscriptionStatus; start: string; done: number; total: number }

function make({ id, type, name, image, status, start, done, total }: Seed): Subscription {
  const step = type === "weekly" ? 7 : 91
  const statusOf = (i: number): SubscriptionDeliveryStatus =>
    i < done ? "delivered" : status === "cancelled" ? "cancelled" : i === done && status === "active" && type === "weekly" ? "preparing" : "scheduled"
  const created = `${start}T09:00:00Z`
  return {
    id,
    plan: {
      id: `plan-${id}`,
      grandma: { id: "1", name: "أم أحمد" },
      box,
      plan_type: type,
      name,
      image_url: image,
      price: 450000,
      duration_days: step * total,
      deliveries_count: total,
      availability_status: "active",
    },
    customer_id: "1",
    address: { ...mockAddresses[0], delivery_zone: { id: "1", name: "المزة", fee: 15000, is_active: true } },
    status,
    start_date: start,
    end_date: addDays(start, step * (total - 1)),
    payment_method: { id: "electronic", name: "الدفع الإلكتروني", type: "electronic", is_active: true },
    payment_deadline: status === "pending_payment" ? new Date(Date.now() + 86_400_000).toISOString() : null,
    subtotal: 450000,
    fee_amount: 15000 * total,
    total_price: 450000 + 15000 * total,
    created_at: created,
    updated_at: created,
    deliveries_done: done,
    deliveries_remaining: total - done,
    deliveries:
      status === "pending_payment"
        ? []
        : Array.from({ length: total }, (_, i) => ({
            id: `${id}-${i}`,
            subscription_id: id,
            delivery_date: addDays(start, step * i),
            status: statusOf(i),
          })),
    cancellation_requests:
      status === "cancelled"
        ? [{ id: `c-${id}`, subscription_id: id, requested_at: created, reason: "سفر", status: "approved" }]
        : [],
    refunds: [],
  }
}

const weekly = "/images/weekly-sham-box.png"
const seasonal = "/images/gift-basket-pickles.webp"
const subscriptions: Subscription[] = [
  make({ id: "7", type: "weekly", name: "صندوق مونة الأسبوعي", image: weekly, status: "active", start: addDays(today(), -6), done: 1, total: 4 }),
  make({ id: "8", type: "seasonal", name: "صندوق مونة الموسم", image: seasonal, status: "active", start: addDays(today(), -250), done: 3, total: 4 }),
  make({ id: "9", type: "seasonal", name: "صندوق خيرات الشام", image: seasonal, status: "pending_payment", start: addDays(today(), 5), done: 0, total: 4 }),
  make({ id: "6", type: "weekly", name: "صندوق مونة الأسبوعي", image: weekly, status: "completed", start: addDays(today(), -90), done: 4, total: 4 }),
  make({ id: "5", type: "seasonal", name: "صندوق مونة الموسم", image: seasonal, status: "cancelled", start: addDays(today(), -300), done: 3, total: 4 }),
]

const error = (status: number, code: string, message: string) => HttpResponse.json({ error: { code, message } }, { status })
const unauthorized = () => error(401, "UNAUTHORIZED", "انتهت الجلسة. سجّل الدخول مجدداً.")
const loggedIn = (request: Request) => /^Bearer access-/.test(request.headers.get("Authorization") ?? "")

export const mySubscriptionsHandlers = [
  http.get(`${API}/subscriptions`, async ({ request }) => {
    await delay(300)
    if (!loggedIn(request)) return unauthorized()
    const sp = new URL(request.url).searchParams
    const status = sp.get("status")
    const page = Number(sp.get("page") ?? 1)
    const limit = Number(sp.get("limit") ?? 20)
    const list = subscriptions.filter((s) => !status || s.status === status)
    const data = list
      .slice((page - 1) * limit, page * limit)
      .map((s) => ({ ...s, deliveries: undefined, cancellation_requests: undefined, refunds: undefined }))
    return HttpResponse.json({ data, meta: { page, limit, total: list.length, total_pages: Math.ceil(list.length / limit) } })
  }),
  http.get<{ id: string }>(`${API}/subscriptions/:id`, async ({ request, params }) => {
    await delay(300)
    if (!loggedIn(request)) return unauthorized()
    const found = subscriptions.find((s) => s.id === params.id)
    return found ? HttpResponse.json(found) : error(404, "NOT_FOUND", "الاشتراك غير موجود.")
  }),
  http.post<{ id: string }>(`${API}/subscriptions/:id/cancellation-requests`, async ({ request, params }) => {
    await delay(400)
    if (!loggedIn(request)) return unauthorized()
    const found = subscriptions.find((s) => s.id === params.id)
    if (!found) return error(404, "NOT_FOUND", "الاشتراك غير موجود.")
    if (found.status !== "active" || found.cancellation_requests?.some((r) => r.status === "pending")) {
      return error(409, "INVALID_STATE_TRANSITION", "لا يمكن إرسال طلب الإلغاء.")
    }
    const body = (await request.json()) as { reason?: string }
    const created = {
      id: `c-${found.id}`,
      subscription_id: found.id,
      requested_at: new Date().toISOString(),
      reason: body.reason ?? null,
      status: "pending" as const,
    }
    found.cancellation_requests = [created]
    return HttpResponse.json(created, { status: 201 })
  }),
]
