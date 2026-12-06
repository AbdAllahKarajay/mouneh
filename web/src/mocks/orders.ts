import { http, HttpResponse, type PathParams } from "msw"
import type { Schemas } from "@/api/contract"
import { todayInDamascus } from "@/features/subscriptions/data"
import { mockAccount } from "./auth"
import { MOCK_PRODUCTS } from "./data/products"
import { addresses, cities, countries, methods, shippingCities, missing, mockError, nextId, orders, paginate, timestamp, unauthorized, zones } from "./support"

const periods: Schemas["DeliveryPeriod"][] = [
  { id: "1", name: "الفترة الصباحية", start_time: "09:00", end_time: "12:00" },
  { id: "2", start_time: "14:00", end_time: "18:00" },
  { id: "3", start_time: "18:00", end_time: "21:00" },
]
const period = periods[0]
const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100
function offsetDate(days: number, from = todayInDamascus()) {
  const date = new Date(from + "T00:00:00Z")
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function validate(request: Schemas["CheckoutRequest"], customerId: string) {
  function invalid(field: string, code: string, message: string) {
    return HttpResponse.json<Schemas["ErrorResponse"]>({
      error: { code: "ORDER_VALIDATION_FAILED", message, details: [{ field, code, message }] },
    }, { status: 422 })
  }

  const { order_type, items, is_gift, gift, shipping, event, delivery_date, delivery_period_id } = request
  const shippingCity = shippingCities.find(({ id, shipping_country_id }) => id === shipping?.shipping_city_id && shipping_country_id === shipping?.shipping_country_id)
  if (!items?.length || items.length > 100 || !["regular", "shipping", "event"].includes(order_type)) return invalid("items", "INVALID_ITEMS", "أضف منتجات إلى السلة واختر قناة طلب صالحة.")
  const lines: Schemas["OrderPreviewItem"][] = []
  let grandma: Schemas["GrandmaRef"] | undefined
  let longestLeadTime = 0
  let schedulingRequired = false

  for (const [index, { product_id, quantity }] of items.entries()) {
    const product = MOCK_PRODUCTS.find(({ id }) => id === product_id)
    if (!product || !product.channels[order_type] || !Number.isFinite(quantity) || quantity <= 0) return invalid(`items[${index}].product_id`, "PRODUCT_NOT_AVAILABLE", "راجع المنتج والكمية وقناة الطلب.")
    if (product.availability === "unavailable" || (product.stock != null && quantity > product.stock) || /نفد/.test(shipping?.recipient_address ?? "")) {
      return invalid(`items[${index}].product_id`, "OUT_OF_STOCK", "الكمية المطلوبة غير متوفرة.")
    }
    if (grandma && grandma.id !== product.grandma.id) return invalid("items", "MULTIPLE_GRANDMAS", "يجب أن تكون منتجات الطلب من جدّة واحدة.")
    grandma = product.grandma
    longestLeadTime = Math.max(longestLeadTime, product.lead_time_days ?? 0)
    schedulingRequired ||= product.fulfillment_type === "made_to_order"
    const unit_price = product.price + (/سعر/.test(shipping?.recipient_address ?? event?.event_address ?? "") ? 5000 : 0)
    lines.push({ product_id, name: product.name, quantity, unit_price, line_total: roundMoney(unit_price * quantity) })
  }
  if (!grandma) return invalid("items", "INVALID_ITEMS", "أضف منتجات إلى السلة.")

  const address = addresses.get(customerId)?.find(({ id }) => id === request.address_id)
  const country = countries.find(({ id }) => id === shipping?.shipping_country_id)
  const eventZone = zones.find(({ id }) => id === event?.delivery_zone_id)
  const giftZone = zones.find(({ id }) => id === gift?.recipient_delivery_zone_id)
  const chosenPeriod = periods.find(({ id }) => id === delivery_period_id)
  const zone = order_type === "event" ? eventZone : is_gift ? giftZone : zones.find(({ id }) => id === address?.delivery_zone_id)
  if (order_type !== "shipping" && zone?.is_active === false) {
    const field = order_type === "event" ? "event.delivery_zone_id" : is_gift ? "gift.recipient_delivery_zone_id" : "address_id"
    return invalid(field, "ZONE_NOT_SERVED", "المنطقة خارج نطاق التوصيل.")
  }
  const earliest = offsetDate(longestLeadTime)
  if (is_gift && (!gift?.wrapping_type || order_type === "event")) return invalid("gift", "INVALID_GIFT", "راجع بيانات الهدية.")
  if (order_type === "regular") {
    if (Boolean(delivery_date) !== Boolean(delivery_period_id)) return invalid("delivery_date", "SCHEDULING_INCOMPLETE", "اختر التاريخ والفترة معاً.")
    if (delivery_date && delivery_date < earliest) return invalid("delivery_date", "DATE_BEFORE_LEAD_TIME", "اختر موعداً بعد مدة التحضير.")
    if ((schedulingRequired && !delivery_date) || (delivery_date && !chosenPeriod)) {
      return invalid("delivery_date", "INVALID_DELIVERY_DATE", "اختر موعد توصيل متاحاً.")
    }
    if (is_gift ? (!giftZone || !gift?.recipient_name || !gift.recipient_phone || !gift.recipient_address) : !address) {
      return invalid(is_gift ? "gift" : "address_id", "INVALID_ADDRESS", "راجع عنوان التوصيل.")
    }
  } else if (request.address_id || delivery_date || delivery_period_id) {
    return invalid("address_id", "INVALID_ADDRESS", "هذه القناة تستخدم بيانات التوصيل الخاصة بها.")
  }
  if (order_type === "shipping" && (!country || !shippingCity || !shipping || !shipping.recipient_name || !shipping.recipient_phone ||
    !shipping.recipient_address || !shipping.preferred_send_date || shipping.preferred_send_date < earliest)) {
    return invalid("shipping", "INVALID_SHIPPING", "راجع بيانات الشحن وتاريخ الإرسال.")
  }
  if (order_type === "event" && (!eventZone || !event?.event_date || event.event_date < earliest ||
    !event.event_time || event.guests_count < 1 || !event.event_address || !event.contact_phone)) {
    return invalid("event", "INVALID_EVENT", "راجع معلومات المناسبة وتاريخها.")
  }

  const fee = order_type === "regular" ? (is_gift ? giftZone?.fee : zones.find(({ id }) => id === address?.delivery_zone_id)?.fee)
    : order_type === "event" ? eventZone?.fee : country?.fee
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.line_total, 0))
  const preview: Schemas["OrderPreview"] = {
    order_type, grandma, is_scheduled: Boolean(delivery_date), scheduling_required: schedulingRequired,
    delivery_date: order_type === "regular" ? delivery_date ?? earliest : order_type === "event" ? event?.event_date : null,
    delivery_period: order_type === "regular" ? chosenPeriod ?? period : null,
    items: lines, subtotal, fee_amount: fee ?? 0, total_amount: roundMoney(subtotal + (fee ?? 0)),
  }
  return { preview, address, country, eventZone, giftZone }
}

function summarize(order: Schemas["Order"]): Schemas["OrderSummary"] {
  const { id, order_type, is_scheduled, is_gift, status, payment_status, total_amount, grandma, delivery_date, created_at, updated_at } = order
  return { id, order_type, is_scheduled, is_gift, status, payment_status, total_amount, grandma, delivery_date, created_at, updated_at }
}

export const orderHandlers = [
  http.get("/api/v1/settings/public", () => HttpResponse.json<Schemas["PublicSettings"]>({ platform_name: "مونة الجدّات", currency: "SYP" })),
  http.get("/api/v1/cities", () => HttpResponse.json(cities)),
  http.get("/api/v1/delivery-zones", ({ request }) => {
    const cityId = new URL(request.url).searchParams.get("city_id")
    return HttpResponse.json(cityId ? zones.filter(({ city_id }) => city_id === cityId) : zones)
  }),
  http.get("/api/v1/shipping-countries", () => HttpResponse.json(countries)),
  http.get("/api/v1/shipping-countries/:id/cities", ({ params }) =>
    countries.some(({ id, is_active }) => id === params.id && is_active)
      ? HttpResponse.json(shippingCities.filter(({ shipping_country_id }) => shipping_country_id === params.id))
      : mockError(404, "SHIPPING_COUNTRY_NOT_FOUND", "بلد الشحن غير موجود.")),
  http.get("/api/v1/payment-methods", () => HttpResponse.json(methods)),
  http.get("/api/v1/delivery/availability", ({ request }) => {
    const params = new URL(request.url).searchParams
    const productIds = params.getAll("product_ids")
    const lead = Math.max(0, ...MOCK_PRODUCTS.filter(({ id }) => productIds.includes(id)).map(({ lead_time_days }) => lead_time_days ?? 0))
    const min_date = offsetDate(lead)
    const from = params.get("date_from") ?? min_date
    const to = params.get("date_to") ?? offsetDate(13, min_date)
    const dates = Array.from({ length: 60 }, (_, day) => offsetDate(day, min_date))
      .filter((date) => date >= from && date <= to).map((date) => ({ date, periods }))
    return HttpResponse.json<Schemas["DeliveryAvailability"]>({ min_date, earliest: dates[0] ? { date: dates[0].date, delivery_period: period } : null, dates })
  }),
  http.post<PathParams, Schemas["CheckoutRequest"]>("/api/v1/orders/preview", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const result = validate(await request.json(), account.user.id)
    return result instanceof HttpResponse ? result : HttpResponse.json(result.preview)
  }),
  http.get<PathParams, never, Schemas["OrderSummaryPage"] | Schemas["ErrorResponse"]>("/api/v1/orders", ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const group = new URL(request.url).searchParams.get("status_group") ?? "all"
    const list = [...orders.values()].reverse().filter(({ customerId, order }) => customerId === account.user.id && (
      group === "all" ||
      (group === "completed" && order.status === "delivered") ||
      (group === "cancelled_or_rejected" && order.status === "cancelled") ||
      (group === "in_progress" && order.status !== "cancelled" && order.status !== "delivered")
    ))
    return HttpResponse.json<Schemas["OrderSummaryPage"]>(paginate(list.map(({ order }) => summarize(order)), request.url))
  }),
  http.post<PathParams, Schemas["CreateOrderRequest"]>("/api/v1/orders", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const body = await request.json()
    const outcome = validate(body, account.user.id)
    if (outcome instanceof HttpResponse) return outcome
    const { preview, address, country, eventZone, giftZone } = outcome
    const method = methods.find(({ id, is_active }) => id === body.payment_method_id && is_active)
    if (!method || (body.order_type !== "regular" && method.type !== "electronic")) {
      return mockError(422, "ORDER_VALIDATION_FAILED", "اختر طريقة دفع مناسبة.", "payment_method_id")
    }
    if (body.expected_total_amount !== preview.total_amount) return HttpResponse.json<Schemas["PriceChangedErrorResponse"]>({
      error: { code: "PRICE_CHANGED", message: "تغيّر الإجمالي. راجع السعر الجديد." }, preview,
    }, { status: 409 })
    const now = timestamp()
    const id = nextId()
    const order: Schemas["Order"] = {
      id, order_type: body.order_type, is_scheduled: preview.is_scheduled, is_gift: body.is_gift, grandma: preview.grandma,
      status: "pending", payment_status: "unpaid", payment_method: method, payment_transactions: [], refunds: [],
      address: address ?? null, delivery_period: preview.delivery_period, delivery_date: preview.delivery_date,
      shipping: body.shipping && country
        ? { ...body.shipping, shipping_country: country, recipient_city: shippingCities.find(({ id }) => id === body.shipping?.shipping_city_id)?.name ?? "" }
        : null,
      event: body.event && eventZone ? { ...body.event, delivery_zone: eventZone } : null,
      gift: body.gift ? { ...body.gift, recipient_delivery_zone: giftZone } : null,
      items: preview.items.map(({ product_id, name, quantity, unit_price }) => ({ id: nextId(), product_id, product_name: name, quantity, unit_price, can_review: false, review: null })),
      total_amount: preview.total_amount, subtotal: preview.subtotal, fee_amount: preview.fee_amount, customer_notes: body.customer_notes,
      created_at: now, updated_at: now, can_cancel: true, cancel_deadline: null, review_deadline: null,
      timeline: [{ id: nextId(), status: "pending", changed_at: now, changed_by: null }],
    }
    orders.set(id, { customerId: account.user.id, order })
    return HttpResponse.json(order, { status: 201, headers: { Location: "/api/v1/orders/" + id } })
  }),
  http.get<{ orderId: string }>("/api/v1/orders/:orderId", ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const entry = orders.get(params.orderId)
    if (entry?.customerId !== account.user.id) return missing()
    const order = entry.order
    if (order.id === "10250" && typeof window !== "undefined" && window.localStorage.getItem("mouneh.mock.live") === "1") {
      const states: Schemas["OrderStatus"][] = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"]
      const index = states.indexOf(order.status)
      const next = index >= 0 ? states[index + 1] : undefined
      if (next) {
        const updated_at = timestamp()
        entry.order = {
          ...order, status: next, can_cancel: false, updated_at,
          timeline: [...order.timeline, { id: nextId(), status: next, changed_at: updated_at }],
          ...(next === "delivered" && {
            review_deadline: new Date(Date.now() + 7 * 86_400_000).toISOString(),
            items: order.items.map((item) => ({ ...item, can_review: true })),
          }),
        }
      }
    }
    return HttpResponse.json(entry.order)
  }),
  http.post<{ orderId: string }, Schemas["OptionalReasonRequest"]>("/api/v1/orders/:orderId/cancel", async ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const entry = orders.get(params.orderId)
    if (entry?.customerId !== account.user.id) return missing()
    if (!entry.order.can_cancel) return mockError(409, "INVALID_TRANSITION", "لا يمكن إلغاء الطلب في هذه الحالة.")
    const body = await request.json().catch(() => undefined)
    const now = timestamp()
    const updated: Schemas["Order"] = {
      ...entry.order, status: "cancelled", cancel_reason: body?.reason ?? null, can_cancel: false, updated_at: now,
      timeline: [...entry.order.timeline, { id: nextId(), status: "cancelled", changed_by: account.user.id, changed_at: now, note: body?.reason }],
    }
    entry.order = updated
    return HttpResponse.json(updated)
  }),
  http.post<{ orderId: string }, Schemas["OrderReviewsInput"]>("/api/v1/orders/:orderId/reviews", async ({ request, params }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const entry = orders.get(params.orderId)
    if (entry?.customerId !== account.user.id) return missing()
    const { order } = entry
    if (order.status !== "delivered") return mockError(409, "ORDER_NOT_DELIVERED", "يمكن التقييم بعد التسليم.")
    if (!order.review_deadline) return mockError(500, "INTERNAL_SERVER_ERROR", "سجل التسليم غير متاح.")
    if (Date.parse(order.review_deadline) <= Date.now()) return mockError(409, "REVIEW_WINDOW_EXPIRED", "انتهت مهلة التقييم.")
    const body = await request.json()
    if (!body.reviews?.length || body.reviews.some(({ rating }) => !Number.isInteger(rating) || rating < 1 || rating > 5)) {
      return mockError(422, "VALIDATION_ERROR", "اختر تقييماً بين 1 و5.", "reviews")
    }
    const reviews: Schemas["Review"][] = []
    for (const input of body.reviews) {
      const item = order.items.find(({ id }) => id === input.order_item_id)
      if (!item) return missing()
      if (item.review || reviews.some(({ order_item_id }) => order_item_id === item.id)) return mockError(409, "REVIEW_ALREADY_EXISTS", "تم تقييم هذا المنتج في الطلب.")
      reviews.push({ ...input, id: nextId(), product_id: item.product_id, published_at: timestamp(), created_at: timestamp() })
    }
    for (const review of reviews) {
      const item = order.items.find(({ id }) => id === review.order_item_id)
      if (item) Object.assign(item, { review, can_review: false })
    }
    return HttpResponse.json(reviews, { status: 201 })
  }),
]
