/**
 * @module features/checkout/mocks/handlers
 * @purpose MSW handlers for the checkout endpoints (addresses, zones, countries, availability, methods, preview, orders,
 *          order payments), returning the Swagger shapes.
 * @rules Dev only. Test switches (typed in the UI):
 *        - event/gift zone or address in «منطقة خارج الخدمة» → 422 ZONE_NOT_SERVED
 *        - event address or shipping city containing «سعر» → prices +5,000 (price popup)
 *        - shipping city containing «نفد» → 422 OUT_OF_STOCK · «فشل» → the payment fails
 *        Products come from A's MOCK_PRODUCTS; made-to-order without lead time counts as 3 days.
 *        Must be listed before A's subscriptionsHandlers: POST /payments falls through to them for subscriptions, and
 *        /payment-methods adds cash to A's electronic method (A filters electronic itself).
 * @used-by src/mocks/handlers.ts
 * @spec swagger Checkout Reference Data, Orders, Payments
 */
import { delay, http, HttpResponse } from "msw"
import { MOCK_PRODUCTS } from "@/mocks/data/products"
import { addDays, today } from "@/shared/lib/format"
import type {
  Address,
  AddressInput,
  CheckoutRequest,
  CreateOrderRequest,
  DeliveryPeriod,
  DeliveryZone,
  ErrorDetail,
  OrderPreview,
  PaymentMethod,
  PaymentTransaction,
  ShippingCountry,
} from "@/shared/types/api"

const API = "/api/v1"
const CLOSED_ZONE = "9"

const zones: DeliveryZone[] = [
  { id: "1", name: "المزة", fee: 15000, is_active: true },
  { id: "2", name: "المالكي", fee: 20000, is_active: true },
  { id: "3", name: "الميدان", fee: 18000, is_active: true },
  { id: CLOSED_ZONE, name: "منطقة خارج الخدمة", fee: 0, is_active: true },
]
const countries: ShippingCountry[] = [
  { id: "1", name: "ألمانيا", fee: 15000000, is_active: true },
  { id: "2", name: "الإمارات", fee: 9000000, is_active: true },
]
const periods: DeliveryPeriod[] = [
  { id: "1", name: null, start_time: "09:00", end_time: "13:00" },
  { id: "2", name: null, start_time: "14:00", end_time: "18:00" },
  { id: "3", name: null, start_time: "18:00", end_time: "21:00" },
]
const methods: PaymentMethod[] = [
  { id: "cash", name: "الدفع عند الاستلام", type: "cash_on_delivery", is_active: true },
  { id: "electronic", name: "الدفع الإلكتروني", type: "electronic", is_active: true },
]
const stamp = "2026-11-01T10:00:00Z"
const addresses: Address[] = [
  { id: "1", delivery_zone_id: "1", city: "دمشق", street: "شارع الجلاء", access_details: "بناء 7", phone: "+963944123456", is_default: true, created_at: stamp, updated_at: stamp },
  { id: "2", delivery_zone_id: "2", city: "دمشق", street: "شارع الشهداء", phone: "+963944123456", is_default: false, created_at: stamp, updated_at: stamp },
]
const payments = new Map<string, { transaction: PaymentTransaction; polls: number; fails: boolean }>()
const orders = new Map<string, { total: number; fails: boolean }>()
let nextId = 100

const unauthorized = () => HttpResponse.json({ error: { code: "UNAUTHORIZED", message: "انتهت الجلسة. سجّل الدخول مجدداً." } }, { status: 401 })
const loggedIn = (request: Request) => /^Bearer access-/.test(request.headers.get("Authorization") ?? "")
const invalid = (...details: ErrorDetail[]) =>
  HttpResponse.json({ error: { code: "ORDER_VALIDATION_FAILED", message: "لا يمكن إنشاء الطلب.", details } }, { status: 422 })
const detail = (field: string, code: string): ErrorDetail => ({ field, code, message: "قيمة غير صالحة." })

const leadOf = (ids: string[]) =>
  Math.max(0, ...MOCK_PRODUCTS.filter((p) => ids.includes(p.id)).map((p) => p.lead_time_days ?? (p.fulfillment_type === "made_to_order" ? 3 : 0)))

function availability(ids: string[]) {
  const min = addDays(today(), Math.max(1, leadOf(ids)))
  const dates = Array.from({ length: 14 }, (_, i) => ({ date: addDays(min, i), periods }))
  return { min_date: min, earliest: { date: min, delivery_period: periods[1] }, dates }
}

function price(body: CheckoutRequest): OrderPreview | ReturnType<typeof invalid> {
  const ids = body.items.map((i) => i.product_id)
  const bump = /سعر/.test(body.shipping?.recipient_city ?? body.event?.event_address ?? "") ? 5000 : 0
  if (/نفد/.test(body.shipping?.recipient_city ?? "")) return invalid(detail("items", "OUT_OF_STOCK"))
  const lines = body.items.flatMap((item) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === item.product_id)
    if (!product) return []
    const unit = product.price + bump
    return [{ product_id: product.id, name: product.name, quantity: item.quantity, unit_price: unit, line_total: unit * item.quantity }]
  })
  if (lines.length !== body.items.length) return invalid(detail("items[0].product_id", "PRODUCT_NOT_AVAILABLE"))

  if (Boolean(body.delivery_date) !== Boolean(body.delivery_period_id)) return invalid(detail("delivery_date", "SCHEDULING_INCOMPLETE"))
  const address = addresses.find((a) => a.id === body.address_id)
  const zoneId = body.event?.delivery_zone_id ?? body.gift?.recipient_delivery_zone_id ?? address?.delivery_zone_id
  if (zoneId === CLOSED_ZONE) {
    const field = body.event ? "event.delivery_zone_id" : body.is_gift ? "gift.recipient_delivery_zone_id" : "address_id"
    return invalid(detail(field, "ZONE_NOT_SERVED"))
  }
  if (body.order_type === "regular" && !zoneId) return invalid(detail("address_id", "ORDER_VALIDATION_FAILED"))
  if (body.order_type === "shipping" && !body.shipping) return invalid(detail("shipping", "ORDER_VALIDATION_FAILED"))
  if (body.order_type === "event" && (!body.event || body.is_gift)) return invalid(detail("event", "ORDER_VALIDATION_FAILED"))

  const slots = availability(ids)
  const wanted = body.event?.event_date ?? body.delivery_date
  if (wanted && wanted < slots.min_date) return invalid(detail("delivery_date", "DATE_BEFORE_LEAD_TIME"))

  const fee =
    body.order_type === "shipping"
      ? (countries.find((c) => c.id === body.shipping?.shipping_country_id)?.fee ?? 0)
      : (zones.find((z) => z.id === zoneId)?.fee ?? 0)
  const subtotal = lines.reduce((sum, l) => sum + l.line_total, 0)
  const regular = body.order_type === "regular"
  return {
    order_type: body.order_type,
    grandma: MOCK_PRODUCTS.find((p) => p.id === ids[0])!.grandma,
    is_scheduled: Boolean(body.delivery_date),
    scheduling_required: regular && leadOf(ids) > 0,
    delivery_date: regular ? (body.delivery_date ?? slots.earliest.date) : null,
    delivery_period: regular ? (periods.find((p) => p.id === body.delivery_period_id) ?? slots.earliest.delivery_period) : null,
    items: lines,
    subtotal,
    fee_amount: fee,
    total_amount: subtotal + fee,
  }
}

export const checkoutHandlers = [
  http.get(`${API}/me/addresses`, async ({ request }) => {
    await delay(300)
    return loggedIn(request) ? HttpResponse.json(addresses) : unauthorized()
  }),
  http.post(`${API}/me/addresses`, async ({ request }) => {
    await delay(400)
    if (!loggedIn(request)) return unauthorized()
    if (addresses.length >= 5) {
      return HttpResponse.json({ error: { code: "ADDRESS_LIMIT_REACHED", message: "وصلت للحد الأقصى من العناوين." } }, { status: 409 })
    }
    const body = (await request.json()) as AddressInput
    const now = new Date().toISOString()
    const address: Address = { ...body, id: String(nextId++), is_default: Boolean(body.is_default), created_at: now, updated_at: now }
    addresses.push(address)
    return HttpResponse.json(address, { status: 201 })
  }),
  http.get(`${API}/delivery-zones`, () => HttpResponse.json(zones)),
  http.get(`${API}/shipping-countries`, () => HttpResponse.json(countries)),
  http.get(`${API}/payment-methods`, async () => {
    await delay(300)
    return HttpResponse.json(methods)
  }),
  http.get(`${API}/delivery/availability`, async ({ request }) => {
    await delay(300)
    return HttpResponse.json(availability(new URL(request.url).searchParams.getAll("product_ids")))
  }),
  http.post(`${API}/orders/preview`, async ({ request }) => {
    await delay(400)
    if (!loggedIn(request)) return unauthorized()
    const result = price((await request.json()) as CheckoutRequest)
    return result instanceof Response ? result : HttpResponse.json(result)
  }),
  http.post(`${API}/orders`, async ({ request }) => {
    await delay(500)
    if (!loggedIn(request)) return unauthorized()
    const body = (await request.json()) as CreateOrderRequest
    const result = price(body)
    if (result instanceof Response) return result
    const method = methods.find((m) => m.id === body.payment_method_id)
    if (!method) return invalid(detail("payment_method_id", "PAYMENT_METHOD_INACTIVE"))
    if (body.order_type !== "regular" && method.type !== "electronic") return invalid(detail("payment_method_id", "ELECTRONIC_PAYMENT_REQUIRED"))
    if (body.expected_total_amount !== result.total_amount) {
      return HttpResponse.json({ error: { code: "PRICE_CHANGED", message: "تغيّرت الأسعار." }, preview: result }, { status: 409 })
    }
    const id = String(nextId++)
    const now = new Date().toISOString()
    orders.set(id, { total: result.total_amount, fails: /فشل/.test(body.shipping?.recipient_city ?? "") })
    return HttpResponse.json(
      {
        id,
        order_type: body.order_type,
        status: "pending",
        payment_status: "unpaid",
        payment_method: method,
        is_gift: Boolean(body.is_gift),
        is_scheduled: result.is_scheduled,
        grandma: result.grandma,
        items: result.items.map((i, n) => ({ id: `${id}-${n}`, product_id: i.product_id, product_name: i.name, quantity: i.quantity, unit_price: i.unit_price })),
        subtotal: result.subtotal,
        fee_amount: result.fee_amount,
        total_amount: result.total_amount,
        can_cancel: true,
        timeline: [{ id: `${id}-t`, status: "pending", changed_at: now }],
        refunds: [],
        payment_transactions: [],
        created_at: now,
        updated_at: now,
      },
      { status: 201 },
    )
  }),
  http.post(`${API}/payments`, async ({ request }) => {
    const body = (await request.clone().json()) as { order_id?: string; payment_method_id: string }
    if (!body.order_id) return undefined // subscriptions: A's handler answers
    await delay(500)
    if (!loggedIn(request)) return unauthorized()
    const order = orders.get(body.order_id)
    if (!order) return HttpResponse.json({ error: { code: "NOT_FOUND", message: "الطلب غير موجود." } }, { status: 404 })
    const now = new Date().toISOString()
    const transaction: PaymentTransaction = {
      id: String(nextId++),
      order_id: body.order_id,
      payment_method_id: body.payment_method_id,
      amount: order.total,
      status: "pending",
      created_at: now,
      updated_at: now,
    }
    payments.set(transaction.id, { transaction, polls: 0, fails: order.fails })
    return HttpResponse.json({ transaction, gateway_action: { mock: true } }, { status: 201 })
  }),
  http.get<{ paymentId: string }>(`${API}/payments/:paymentId`, async ({ params, request }) => {
    if (!loggedIn(request)) return unauthorized()
    const payment = payments.get(params.paymentId)
    if (!payment) return undefined
    payment.polls += 1
    if (payment.polls >= 2) payment.transaction.status = payment.fails ? "failed" : "succeeded"
    return HttpResponse.json(payment.transaction)
  }),
]
