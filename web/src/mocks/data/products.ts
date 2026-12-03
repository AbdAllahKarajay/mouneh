import type { components } from "@/shared/types/api/schema"
import { ASSETS } from "@/lib/assets"

type ApiProduct = components["schemas"]["Product"]

export function withAbsoluteProductImages(product: ApiProduct, baseUrl: string): ApiProduct {
    return {
        ...product,
        images: product.images.map((image) => ({ ...image, image_url: new URL(image.image_url, baseUrl).href })),
    }
}

const GRANDMAS = {
    ahmad: { id: "1", name: "أم أحمد" },
    khaled: { id: "2", name: "أم خالد" },
}

const timestamps = {
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
}

export const MOCK_CATEGORIES = {
    cooked: { id: "1", name: "طبخات", status: "active", ...timestamps },
    mouneh: { id: "2", name: "مونة", status: "active", ...timestamps },
    boxes: { id: "3", name: "صناديق", status: "active", ...timestamps },
} as const

function mockSeason(id: string, name: string, startDate: string, endDate: string): components["schemas"]["Season"] {
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Damascus" })
    return {
        id,
        name,
        start_date: startDate,
        end_date: endDate,
        status: today < startDate ? "upcoming" : today > endDate ? "ended" : "active",
        ...timestamps,
    }
}

export const MOCK_SEASONS = {
    winter: mockSeason("1", "شتاء الشام", "2026-12-01", "2027-02-28"),
    eid: mockSeason("2", "العيد", "2027-03-01", "2027-03-31"),
}

type MakeInput = {
    id: string
    name: string
    grandma: keyof typeof GRANDMAS
    category: keyof typeof MOCK_CATEGORIES
    season?: keyof typeof MOCK_SEASONS
    price: number
    unit: string
    availability: ApiProduct["availability"]
    image: string
    isBox?: boolean
}

function make(p: MakeInput): ApiProduct {
    return {
        id: p.id,
        grandma: GRANDMAS[p.grandma],
        category: MOCK_CATEGORIES[p.category],
        season: p.season ? MOCK_SEASONS[p.season] : null,
        name: p.name,
        price: p.price,
        sale_unit: p.unit,
        status: "active",
        fulfillment_type: p.availability === "made_to_order" ? "made_to_order" : "ready",
        stock: p.availability === "made_to_order" ? null : p.availability === "available" ? 30 : 0,
        lead_time_days: p.availability === "made_to_order" ? 2 : null,
        allow_scheduling: p.availability === "made_to_order",
        channels: { regular: true, shipping: true, event: true },
        availability: p.availability,
        rating_avg: 4.9,
        is_box: p.isBox ?? false,
        images: [{ id: p.id + "1", image_url: p.image }],
        box: p.isBox ? { items: [
            { id: p.id + "1", product_id: "3", quantity: 1 },
            { id: p.id + "2", product_id: "4", quantity: 1 },
        ] } : null,
    }
}

export const MOCK_PRODUCTS: ApiProduct[] = [
    make({ id: "1", name: "ورق عنب", grandma: "ahmad", category: "cooked", price: 380000, unit: "كيلو", availability: "made_to_order", image: ASSETS.dishWarakEnab }),
    make({ id: "2", name: "صندوق مونة الشام", grandma: "khaled", category: "boxes", season: "winter", price: 400000, unit: "صندوق واحد", availability: "unavailable", image: ASSETS.giftBasketPickles, isBox: true }),
    make({ id: "3", name: "مربى مشمش", grandma: "khaled", category: "mouneh", price: 125000, unit: "مرطبان (800 غ)", availability: "available", image: ASSETS.mounehApricotJam }),
    make({ id: "4", name: "زيتون اسود", grandma: "khaled", category: "mouneh", price: 125000, unit: "مرطبان (800 غ)", availability: "available", image: ASSETS.mounehBlackOlives }),
    make({ id: "5", name: "معمول بالفستق", grandma: "khaled", category: "mouneh", season: "eid", price: 520000, unit: "مرطبان (800 غ)", availability: "made_to_order", image: ASSETS.dishMaamoul }),
    make({ id: "6", name: "كبة مقلية", grandma: "khaled", category: "cooked", price: 460000, unit: "كيلو", availability: "available", image: ASSETS.dishKibbeh }),
        ...[1, 2, 3].map((n) =>
        make({
        id: String(6 + n),
        name: "صندوق شتاء الشام",
        grandma: "ahmad",
        category: "boxes",
        season: "winter",
        price: 450000,
        unit: "صندوق",
        availability: "available",
        image: ASSETS.boxes,
        isBox: true,
        })
    ),
]
