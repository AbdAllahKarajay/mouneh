/**
 * @module features/orders/mocks/handlers
 * @purpose MSW handlers for my orders: one order per Figma frame, every status, cancel and reviews (dev only).
 * @rules 10245 regular preparing · 10246 scheduled confirmed · 10247 shipping out_for_delivery · 10248 event pending ·
 *        10249 gift ready · 10230 delivered (reviewable) · 10198 cancelled + refunded · 10250 regular pending (cancellable).
 *        Test switch: with localStorage "mouneh.mock.live" = "1", 10250 moves one status forward on every GET, to watch
 *        the tracking animation.
 * @used-by src/mocks/handlers.ts
 * @spec swagger Orders, Reviews
 */
import { delay, http, HttpResponse } from "msw"
import { MOCK_PRODUCTS } from "@/mocks/data/products"
import { mockAddresses } from "@/shared/address/mock-data"
import { addDays, today } from "@/shared/lib/format"
import type { Order, OrderStatus, OrderSummary, PaymentMethod, Review } from "@/shared/types/api"

const API = "/api/v1"
const FLOW: OrderStatus[] = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"]
const CASH: PaymentMethod = { id: "cash", name: "الدفع عند الاستلام", type: "cash_on_delivery", is_active: true }
const CARD: PaymentMethod = { id: "electronic", name: "دفع إلكتروني", type: "electronic", is_active: true }
const PERIOD = { id: "1", name: null, start_time: "09:00", end_time: "13:00" }
const zone = { id: "1", name: "المزة", fee: 15000, is_active: true }

const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString()

function timeline(status: OrderStatus): Order["timeline"] {
  const reached = status === "cancelled" ? (["pending", "cancelled"] as OrderStatus[]) : FLOW.slice(0, FLOW.indexOf(status) + 1)
  return reached.map((s, i) => ({ id: `${s}-${i}`, status: s, changed_at: at((reached.length - i) * 7) }))
}

type Seed = Partial<Order> & { id: string; status: OrderStatus; products: string[] }

function make({ id, status, products, ...rest }: Seed): Order {
  const items = products.map((productId, i) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === productId)!
    return {
      id: `${id}-${i}`,
      product_id: productId,
      product_name: product.name,
      quantity: 1,
      unit_price: product.price,
      review: null,
      can_review: status === "delivered",
    }
  })
  const subtotal = items.reduce((sum, i) => sum + i.unit_price, 0)
  const fee = rest.order_type === "shipping" ? 150000 : 15000
  return {
    id,
    order_type: "regular",
    is_scheduled: false,
    is_gift: false,
    status,
    payment_status: "unpaid",
    payment_method: CASH,
    total_amount: subtotal + fee,
    subtotal,
    fee_amount: fee,
    grandma: MOCK_PRODUCTS.find((p) => p.id === products[0])!.grandma,
    delivery_date: addDays(today(), 3),
    delivery_period: PERIOD,
    address: { ...mockAddresses[0], delivery_zone: zone },
    items,
    can_cancel: status === "pending",
    timeline: timeline(status),
    refunds: [],
    payment_transactions: [],
    created_at: at(50),
    updated_at: at(1),
    ...rest,
  }
}

const jars = ["apricot-jam", "black-olives", "kibbeh-fried"]

const orders: Order[] = [
  make({ id: "10250", status: "pending", products: jars }),
  make({
    id: "10249",
    status: "ready",
    products: jars,
    is_gift: true,
    address: null,
    payment_method: CARD,
    payment_status: "paid",
    gift: {
      recipient_name: "نور أحمد",
      recipient_phone: "+963944000111",
      recipient_delivery_zone: zone,
      recipient_address: "شارع الفرات، بناء 12",
      wrapping_type: "كرافت وشريط",
      card_message: "كل عام وأنتِ بخير، بكل الحب.",
      sender_name: "سارة",
      hide_sender: false,
    },
  }),
  make({
    id: "10248",
    status: "pending",
    products: ["warak-enab"],
    order_type: "event",
    address: null,
    payment_method: CARD,
    payment_status: "paid",
    delivery_date: addDays(today(), 12),
    event: {
      event_type: "graduation",
      event_date: addDays(today(), 12),
      event_time: "17:00",
      guests_count: 30,
      delivery_zone: zone,
      event_address: "صالة الياسمين",
      contact_phone: "+963944000111",
      special_notes: "تجهيز صواني الضيافة قبل بدء الحفل",
    },
  }),
  make({
    id: "10247",
    status: "out_for_delivery",
    products: jars,
    order_type: "shipping",
    address: null,
    payment_method: CARD,
    payment_status: "paid",
    delivery_date: addDays(today(), 4),
    delivery_period: null,
    shipping: {
      shipping_country: { id: "1", name: "ألمانيا", fee: 150000, is_active: true },
      recipient_city: "برلين",
      recipient_name: "سارة محمد",
      recipient_phone: "+4917612345678",
      recipient_address: "شارع ألكسندر، بناء 12",
      preferred_send_date: addDays(today(), 4),
      shipping_notes: null,
      shipping_company_name: "DHL",
      tracking_number: "DH123456789DE",
    },
  }),
  make({ id: "10246", status: "confirmed", products: ["warak-enab"], is_scheduled: true, prepare_start_date: today() }),
  make({ id: "10245", status: "preparing", products: jars }),
  make({ id: "10230", status: "delivered", products: jars, payment_status: "paid" }),
  make({
    id: "10198",
    status: "cancelled",
    products: jars,
    payment_method: CARD,
    payment_status: "refunded",
    cancel_reason: "تم إلغاء الطلب بناءً على طلبك",
    refunds: [{ id: "r1", amount: 725000, reason: null, recorded_at: at(2) }],
  }),
]

const summary = (o: Order): OrderSummary => ({
  id: o.id,
  order_type: o.order_type,
  is_scheduled: o.is_scheduled,
  is_gift: o.is_gift,
  status: o.status,
  payment_status: o.payment_status,
  total_amount: o.total_amount,
  grandma: o.grandma,
  delivery_date: o.delivery_date,
  created_at: o.created_at,
  updated_at: o.updated_at,
})

const error = (status: number, code: string, message: string) => HttpResponse.json({ error: { code, message } }, { status })
const unauthorized = () => error(401, "UNAUTHORIZED", "انتهت الجلسة. سجّل الدخول مجدداً.")
const loggedIn = (request: Request) => /^Bearer access-/.test(request.headers.get("Authorization") ?? "")

const inGroup: Record<string, (o: Order) => boolean> = {
  all: () => true,
  in_progress: (o) => o.status !== "delivered" && o.status !== "cancelled",
  completed: (o) => o.status === "delivered",
  cancelled_or_rejected: (o) => o.status === "cancelled",
}

export const ordersHandlers = [
  http.get(`${API}/orders`, async ({ request }) => {
    await delay(300)
    if (!loggedIn(request)) return unauthorized()
    const sp = new URL(request.url).searchParams
    const page = Number(sp.get("page") ?? 1)
    const limit = Number(sp.get("limit") ?? 20)
    const list = orders.filter(inGroup[sp.get("status_group") ?? "all"] ?? inGroup.all)
    return HttpResponse.json({
      data: list.slice((page - 1) * limit, page * limit).map(summary),
      meta: { page, limit, total: list.length, total_pages: Math.ceil(list.length / limit) },
    })
  }),
  http.get<{ id: string }>(`${API}/orders/:id`, async ({ request, params }) => {
    await delay(300)
    if (!loggedIn(request)) return unauthorized()
    const order = orders.find((o) => o.id === params.id)
    if (!order) return error(404, "NOT_FOUND", "الطلب غير موجود.")
    const next = FLOW[FLOW.indexOf(order.status) + 1]
    const response = structuredClone(order)
    if (order.id === "10250" && next && localStorage.getItem("mouneh.mock.live") === "1") {
      order.status = next
      Object.assign(order, { can_cancel: false })
      order.timeline.push({ id: next, status: next, changed_at: new Date().toISOString() })
    }
    return HttpResponse.json(response)
  }),
  http.post<{ id: string }>(`${API}/orders/:id/cancel`, async ({ request, params }) => {
    await delay(500)
    if (!loggedIn(request)) return unauthorized()
    const order = orders.find((o) => o.id === params.id)
    if (!order) return error(404, "NOT_FOUND", "الطلب غير موجود.")
    if (!order.can_cancel) return error(409, "INVALID_STATE_TRANSITION", "لا يمكن إلغاء الطلب.")
    const body = (await request.json()) as { reason?: string }
    order.status = "cancelled"
    Object.assign(order, { can_cancel: false })
    order.cancel_reason = body.reason ?? null
    order.timeline.push({ id: "cancelled", status: "cancelled", changed_at: new Date().toISOString() })
    if (order.payment_status === "paid") order.payment_status = "refunded"
    return HttpResponse.json(order)
  }),
  http.post<{ id: string }>(`${API}/orders/:id/reviews`, async ({ request, params }) => {
    await delay(500)
    if (!loggedIn(request)) return unauthorized()
    const order = orders.find((o) => o.id === params.id)
    if (!order) return error(404, "NOT_FOUND", "الطلب غير موجود.")
    if (order.status !== "delivered") return error(409, "ORDER_NOT_DELIVERED", "لم يُسلَّم الطلب بعد.")
    const body = (await request.json()) as { reviews: { order_item_id: string; rating: number; comment?: string }[] }
    const now = new Date().toISOString()
    const created: Review[] = []
    for (const input of body.reviews) {
      const item = order.items.find((i) => i.id === input.order_item_id)
      if (!item) return error(404, "NOT_FOUND", "المنتج غير موجود.")
      if (item.review) return error(409, "REVIEW_ALREADY_EXISTS", "قُيّم من قبل.")
      const review: Review = {
        id: `rv-${item.id}`,
        order_item_id: item.id,
        product_id: item.product_id,
        rating: input.rating,
        comment: input.comment ?? null,
        published_at: now,
        created_at: now,
        updated_at: now,
      }
      item.review = review
      Object.assign(item, { can_review: false })
      created.push(review)
    }
    return HttpResponse.json(created, { status: 201 })
  }),
  http.get<{ id: string }>(`${API}/products/:id`, ({ params }) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === params.id)
    return product ? HttpResponse.json(product) : undefined
  }),
]
