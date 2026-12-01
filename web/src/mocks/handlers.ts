import { delay, http, HttpResponse } from "msw"
import { MOCK_PRODUCTS } from "./data/products"
import { MOCK_GRANDMAS , getMockGrandmaDetail} from "./data/grandmas"
import { authHandlers } from "@/features/auth/mocks/handlers" // Part B (E3)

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
  http.get("/api/v1/grandmas", async ({ request }) => {
    await delay(300)
    const sp = new URL(request.url).searchParams

    const q = sp.get("q")?.trim() ?? ""
    const month = sp.get("is_grandma_of_month")
    const page = Number(sp.get("page") ?? 1)
    const limit = Number(sp.get("limit") ?? 20)

    const list = MOCK_GRANDMAS.filter(
      (g) =>
        (!q || g.name.includes(q)) &&
        (month === null || String(g.is_grandma_of_month) === month)
    )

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
  
   http.get("/api/v1/grandmas/:id", async ({ params }) => {
    await delay(300)
    const detail = getMockGrandmaDetail(String(params.id))
    if (!detail) {
      return HttpResponse.json(
        { error: { code: "NOT_FOUND", message: "Resource not found." } },
        { status: 404 }
      )
    }
    return HttpResponse.json(detail)
  }),
]

export const handlers = [
  http.get("/api/health", () =>
    HttpResponse.json({ status: "ok", message: "MSW is working!" })
  ),
  ...productsHandlers,
 ...grandmasHandlers,
  ...authHandlers, // Part B (E3)
]

