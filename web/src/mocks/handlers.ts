import { delay, http, HttpResponse } from "msw"
import type { PathParams } from "msw"
import type { components } from "@/shared/types/api/schema"
import type { GrandmaPage } from "@/features/grandmas/api"
import { subscriptionsHandlers } from "@/mocks/subscriptions"
import { authHandlers } from "./auth"
import { accountHandlers } from "./account"
import { orderHandlers } from "./orders"
import { paymentHandlers } from "./payments"
import { mockError } from "./support"
import { MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_SEASONS, withAbsoluteProductImages } from "./data/products"
import { MOCK_GRANDMAS, findMockVoiceMessage, getMockGrandmaDetail } from "./data/grandmas"
import { mockOrders } from "@/features/orders/mocks/fixtures"
import { mockSubscriptions } from "@/features/my-subscriptions/mocks/fixtures"
import { mockNotifications } from "@/features/notifications/mocks/fixtures"
import { authDemoAccount } from "@/features/auth/mocks/auth-fixtures"
import { mockAddresses } from "@/shared/address/mock-data"
import { notifications } from "./account"
import { addresses, orders, subscriptions, zones } from "./support"

type Schemas = components["schemas"]

const catalogHandlers = [
  http.get("/api/v1/categories", async () => {
    await delay(300)
    return HttpResponse.json<Schemas["Category"][]>(Object.values(MOCK_CATEGORIES))
  }),

  http.get("/api/v1/seasons", async ({ request }) => {
    await delay(300)
    const params = new URL(request.url).searchParams
    const status = params.get("status")
    const page = Number(params.get("page") ?? 1)
    const limit = Number(params.get("limit") ?? 20)
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100 ||
      (status !== null && !["upcoming", "active", "ended"].includes(status))) {
      return HttpResponse.json<Schemas["ErrorResponse"]>(
        { error: { code: "VALIDATION_ERROR", message: "معلمات طلب المواسم غير صالحة.", details: [{ field: "query", code: "invalid", message: "راجع حالة الموسم ورقم الصفحة وحجمها." }] } },
        { status: 422 },
      )
    }

    const seasons = Object.values(MOCK_SEASONS).filter((season) => status === null || season.status === status)
    const start = (page - 1) * limit
    return HttpResponse.json({
      data: seasons.slice(start, start + limit),
      meta: { page, limit, total: seasons.length, total_pages: Math.ceil(seasons.length / limit) },
    })
  }),
]

const productsHandlers = [
  http.get("/api/v1/products", async ({ request }) => {
    await delay(300)
    const sp = new URL(request.url).searchParams

    const q = sp.get("q")?.trim() ?? ""
    const categoryId = sp.get("category_id")
    const grandmaId = sp.get("grandma_id")
    const seasonId = sp.get("season_id")
    const availability = sp.get("availability")
    const isBox = sp.get("is_box")
    const sort = sp.get("sort") ?? "newest"
    const channel = sp.get("channel") ?? "regular"
    const page = Number(sp.get("page") ?? 1)
    const limit = Number(sp.get("limit") ?? 20)
    if (!(channel === "regular" || channel === "shipping" || channel === "event") ||
      !["newest", "most_ordered", "price_asc", "price_desc", "rating"].includes(sort) ||
      !Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100 || Array.from(q).length > 100) {
      return HttpResponse.json<Schemas["ErrorResponse"]>({ error: {
        code: "VALIDATION_ERROR", message: "معلمات طلب المنتجات غير صالحة.",
        details: [{ field: "query", code: "invalid", message: "راجع خيارات البحث والصفحة." }],
      } }, { status: 422 })
    }

    const list = MOCK_PRODUCTS.filter(
      (p) =>
        p.channels[channel] && p.status === "active" &&
        (!q || p.name.includes(q) || p.grandma.name.includes(q)) &&
        (!categoryId || p.category.id === categoryId) &&
        (!grandmaId || p.grandma.id === grandmaId) &&
        (!seasonId || p.season?.id === seasonId) &&
        (!availability || p.availability === availability) &&
        (isBox === null || String(p.is_box) === isBox)
    )

    if (sort === "price_asc") list.sort((a, b) => a.price - b.price)
    if (sort === "price_desc") list.sort((a, b) => b.price - a.price)
    if (sort === "rating") list.sort((a, b) => (b.rating_avg ?? 0) - (a.rating_avg ?? 0))
    if (sort === "newest") list.reverse()

    const start = (page - 1) * limit
    return HttpResponse.json({
      data: list.slice(start, start + limit).map((product) => withAbsoluteProductImages(product, request.url)),
      meta: {
        page,
        limit,
        total: list.length,
        total_pages: Math.max(1, Math.ceil(list.length / limit)),
      },
    })
  }),
  http.get<{ productId: string }>("/api/v1/products/:productId", ({ params, request }) => {
    const product = MOCK_PRODUCTS.find(({ id, status }) => id === params.productId && status === "active")
    return product
      ? HttpResponse.json<Schemas["Product"]>(withAbsoluteProductImages(product, request.url))
      : HttpResponse.json<Schemas["ErrorResponse"]>({ error: { code: "NOT_FOUND", message: "المنتج غير موجود." } }, { status: 404 })
  }),
]

const grandmasHandlers = [
  http.get("/mock-media/voice.wav", () => {
    const sampleRate = 8_000
    const samples = sampleRate
    const bytes = new Uint8Array(44 + samples * 2)
    const header = new DataView(bytes.buffer)
    const encoder = new TextEncoder()
    bytes.set(encoder.encode("RIFF"), 0)
    header.setUint32(4, bytes.length - 8, true)
    bytes.set(encoder.encode("WAVEfmt "), 8)
    header.setUint32(16, 16, true)
    header.setUint16(20, 1, true)
    header.setUint16(22, 1, true)
    header.setUint32(24, sampleRate, true)
    header.setUint32(28, sampleRate * 2, true)
    header.setUint16(32, 2, true)
    header.setUint16(34, 16, true)
    bytes.set(encoder.encode("data"), 36)
    header.setUint32(40, samples * 2, true)
    // A short synthetic chime makes playback testable in mock mode.
    for (let index = 0; index < samples; index++) {
      const sample = Math.sin(2 * Math.PI * 440 * index / sampleRate) * (1 - index / samples) * 2_000
      header.setInt16(44 + index * 2, sample, true)
    }
    return new HttpResponse(bytes, { headers: { "Content-Type": "audio/wav" } })
  }),
  http.get<PathParams, never, GrandmaPage | Schemas["ErrorResponse"]>("/api/v1/grandmas", async ({ request }) => {
    await delay(300)
    const sp = new URL(request.url).searchParams

    const rawQuery = sp.get("q") ?? ""
    const month = sp.get("is_grandma_of_month")
    const page = Number(sp.get("page") ?? 1)
    const limit = Number(sp.get("limit") ?? 20)
    const details: NonNullable<Schemas["ErrorResponse"]["error"]["details"]> = []

    if (Array.from(rawQuery).length > 100) {
      details.push({ field: "q", code: "max_length", message: "يجب ألا يتجاوز البحث 100 حرف." })
    }
    if (month !== null && month !== "true" && month !== "false") {
      details.push({ field: "is_grandma_of_month", code: "invalid", message: "اختر قيمة منطقية صالحة." })
    }
    if (!Number.isInteger(page) || page < 1) {
      details.push({ field: "page", code: "invalid", message: "رقم الصفحة يجب أن يكون عددًا صحيحًا موجبًا." })
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      details.push({ field: "limit", code: "invalid", message: "حجم الصفحة يجب أن يكون بين 1 و100." })
    }
    if (details.length) {
      return HttpResponse.json<Schemas["ErrorResponse"]>(
        { error: { code: "VALIDATION_ERROR", message: "بعض حقول الطلب غير صالحة.", details } },
        { status: 422 },
      )
    }

    const q = rawQuery.trim()
    const list = MOCK_GRANDMAS.filter(
      (g) =>
        g.status !== "pending" &&
        (!q || g.name.includes(q)) &&
        (month === null || String(g.is_grandma_of_month) === month)
    )

    const start = (page - 1) * limit
    return HttpResponse.json<GrandmaPage>({
      data: list.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: list.length,
        total_pages: Math.ceil(list.length / limit),
      },
    })
  }),

  http.get<{ grandmaId: string }>("/api/v1/grandmas/:grandmaId", async ({ params, request }) => {
    await delay(300)
    const detail = getMockGrandmaDetail(params.grandmaId, new URL(request.url).origin)
    if (!detail) {
      return HttpResponse.json<Schemas["ErrorResponse"]>(
        { error: { code: "NOT_FOUND", message: "الجدّة غير موجودة." } },
        { status: 404 },
      )
    }
    return HttpResponse.json(detail)
  }),

  http.get<{ voiceMessageUuid: string }>("/api/v1/voice-messages/:voiceMessageUuid", async ({ params, request }) => {
    await delay(300)
    const message = findMockVoiceMessage(params.voiceMessageUuid, new URL(request.url).origin)
    if (!message) {
      return HttpResponse.json<Schemas["ErrorResponse"]>(
        { error: { code: "NOT_FOUND", message: "الرسالة الصوتية غير موجودة." } },
        { status: 404 },
      )
    }
    return HttpResponse.json(message)
  }),
]

const demoCustomerId = authDemoAccount.user.id
addresses.set(demoCustomerId, mockAddresses.map((address) => ({
  ...address, delivery_zone: zones.find(({ id }) => id === address.delivery_zone_id),
})))
for (const order of mockOrders) orders.set(order.id, { customerId: demoCustomerId, order })
for (const subscription of mockSubscriptions) subscriptions.set(subscription.id, subscription)
notifications.set(demoCustomerId, mockNotifications)

export const handlers = [
  http.get("/api/health", () => HttpResponse.json({ status: "ok", message: "MSW is working!" })),
  ...productsHandlers,
  ...catalogHandlers,
  ...grandmasHandlers,
  ...authHandlers,
  ...accountHandlers,
  ...orderHandlers,
  ...subscriptionsHandlers,
  ...paymentHandlers,
  http.all(/\/api\/v1(?:\/|$)/, () => mockError(404, "NOT_FOUND", "المسار غير متاح في المحاكاة.")),
]

