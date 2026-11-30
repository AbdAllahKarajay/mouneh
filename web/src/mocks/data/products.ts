import type { components } from "@/api/schema"
import { ASSETS } from "@/lib/assets"

type ApiProduct = components["schemas"]["Product"]

const GRANDMAS = {
    ahmad: { id: "1", name: "أم أحمد" },
    khaled: { id: "2", name: "أم خالد" },
}

const CATEGORIES = {
    cooked: { id: "1", name: "طبخات", status: "active" },
    mouneh: { id: "2", name: "مونة", status: "active" },
    boxes: { id: "3", name: "صناديق", status: "active" },
} as const

const SEASONS = {
    winter: { id: "1", name: "شتاء الشام", start_date: "2026-12-01", end_date: "2027-02-28", status: "upcoming" },
    eid: { id: "2", name: "العيد", start_date: "2027-03-01", end_date: "2027-03-31", status: "upcoming" },
} as const

type MakeInput = {
    id: string
    name: string
    grandma: keyof typeof GRANDMAS
    category: keyof typeof CATEGORIES
    season?: keyof typeof SEASONS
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
        category: CATEGORIES[p.category],
        season: p.season ? SEASONS[p.season] : null,
        name: p.name,
        price: p.price,
        sale_unit: p.unit,
        status: "active",
        fulfillment_type: p.availability === "made_to_order" ? "made_to_order" : "ready",
        allow_scheduling: p.availability === "made_to_order",
        channels: { regular: true, shipping: true, event: true },
        availability: p.availability,
        rating_avg: 4.9,
        is_box: p.isBox ?? false,
        images: [{ id: `${p.id}-img`, image_url: p.image }],
    }
}

export const MOCK_PRODUCTS: ApiProduct[] = [
    make({ id: "warak-enab", name: "ورق عنب", grandma: "ahmad", category: "cooked", price: 380000, unit: "كيلو", availability: "made_to_order", image: ASSETS.dishWarakEnab }),
    make({ id: "mouneh-shami-box", name: "صندوق مونة الشام", grandma: "khaled", category: "boxes", season: "winter", price: 400000, unit: "صندوق واحد", availability: "unavailable", image: ASSETS.giftBasketPickles, isBox: true }),
    make({ id: "apricot-jam", name: "مربى مشمش", grandma: "khaled", category: "mouneh", price: 125000, unit: "مرطبان (800 غ)", availability: "available", image: ASSETS.mounehApricotJam }),
    make({ id: "black-olives", name: "زيتون اسود", grandma: "khaled", category: "mouneh", price: 125000, unit: "مرطبان (800 غ)", availability: "available", image: ASSETS.mounehBlackOlives }),
    make({ id: "maamoul-pistachio", name: "معمول بالفستق", grandma: "khaled", category: "mouneh", season: "eid", price: 520000, unit: "مرطبان (800 غ)", availability: "made_to_order", image: ASSETS.dishMaamoul }),
    make({ id: "kibbeh-fried", name: "كبة مقلية", grandma: "khaled", category: "cooked", price: 460000, unit: "كيلو", availability: "available", image: ASSETS.dishKibbeh }),
        ...[1, 2, 3].map((n) =>
        make({
        id: `winter-box-${n}`,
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