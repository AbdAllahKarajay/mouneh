import { delay, http, HttpResponse } from "msw"
import type { PathParams } from "msw"
import type { components } from "@/api/schema"
import { subscriptionsHandlers } from "@/mocks/subscriptions"
import { MOCK_PRODUCTS } from "./data/products"
import { MOCK_GRANDMAS, findMockVoiceMessage, getMockGrandmaDetail } from "./data/grandmas"
import { authHandlers } from "@/features/auth/mocks/handlers" // Part B (E3)
import { accountHandlers } from "@/features/account/mocks/handlers" // Part B (E3)
import { ordersHandlers } from "@/features/orders/mocks/handlers" // Part B (E3)
import { mySubscriptionsHandlers } from "@/features/my-subscriptions/mocks/handlers" // Part B (E3)
import { notificationsHandlers } from "@/features/notifications/mocks/handlers" // Part B (E3)
import { checkoutHandlers } from "@/features/checkout/mocks/handlers" // Part B (E3)

type Schemas = components["schemas"]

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
    const page = Number(sp.get("page") ?? 1)
    const limit = Number(sp.get("limit") ?? 20)

    const list = MOCK_PRODUCTS.filter(
      (p) =>
        (!q || p.name.includes(q) || p.grandma.name.includes(q)) &&
        (!categoryId || p.category.id === categoryId) &&
        (!grandmaId || p.grandma.id === grandmaId) &&
        (!seasonId || p.season?.id === seasonId) &&
        (!availability || p.availability === availability) &&
        (isBox === null || String(p.is_box) === isBox)
    )

    if (sort === "price_asc") list.sort((a, b) => a.price - b.price)
    if (sort === "price_desc") list.sort((a, b) => b.price - a.price)

    const start = (page - 1) * limit
    return HttpResponse.json({
      data: list.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: list.length,
        total_pages: Math.max(1, Math.ceil(list.length / limit)),
      },
    })
  }),
]

const grandmasHandlers = [
  http.get<PathParams, never, Schemas["GrandmaPage"] | Schemas["ErrorResponse"]>("/api/v1/grandmas", async ({ request }) => {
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
    return HttpResponse.json<Schemas["GrandmaPage"]>({
      data: list.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: list.length,
        total_pages: Math.max(1, Math.ceil(list.length / limit)),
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

export const handlers = [
  http.get("/api/health", () =>
    HttpResponse.json({ status: "ok", message: "MSW is working!" })
  ),
  ...productsHandlers,
  ...grandmasHandlers,
  ...checkoutHandlers, // Part B (E3) — before subscriptionsHandlers (shared /payments and /payment-methods)
  ...subscriptionsHandlers,
  ...authHandlers, // Part B (E3)
  ...accountHandlers, // Part B (E3)
  ...ordersHandlers, // Part B (E3)
  ...notificationsHandlers, // Part B (E3)
  ...mySubscriptionsHandlers, // Part B (E3)
]

