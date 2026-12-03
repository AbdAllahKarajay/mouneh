import type {
  ChannelAvailability,
  DetailImage,
  DetailSummaryData,
} from "@/components/shared/product-detail/detail"
import { ASSETS } from "@/lib/assets"

export type BoxItem = {
  id: string
  name: string
  quantity: string
  image?: string
  href?: string
}

export type BoxFact = DetailSummaryData["facts"][number] & {
  kind: "preparation" | "scheduling" | "storage"
}

export type BoxDetail = Omit<DetailSummaryData, "facts"> & {
  facts: readonly BoxFact[]
  id: string
  shortName: string
  category: { label: string; href: string }
  channels: ChannelAvailability
  images: readonly DetailImage[]
  contents: readonly BoxItem[]
  relatedIds: readonly string[]
}

export const BOX_DETAILS: Record<string, BoxDetail> = {
  "mouneh-shami-box": {
    id: "mouneh-shami-box",
    name: "صندوق مونة الشام",
    shortName: "صندوق مونة الشام",
    category: { label: "الصناديق", href: "/products?category=boxes" },
    badge: "متوفر",
    grandma: {
      id: "um-ahmad-1",
      name: "تيتة أم أحمد",
      image: ASSETS.grandmaPortrait,
    },
    rating: 4.8,
    reviewsCount: 126,
    price: 450000,
    unit: "صندوق",
    description:
      "صندوق مختار بعناية من أشهر منتجات المونة الشامية التقليدية، بنكهات أصيلة من مطبخ جداتنا.",
    facts: [
      { kind: "preparation", label: "مدة التحضير", value: "جاهز للطلب مباشر" },
      { kind: "scheduling", label: "الجدولة", value: "متاحة" },
      { kind: "storage", label: "التخزين", value: "حسب تعليمات كل منتج" },
    ],
    channels: { regular: true, shipping: true, events: false },
    images: [
      { src: ASSETS.mounehBox, alt: "سلة قش فيها برطمانات مونة شامية" },
      { src: ASSETS.mounehApricotJam, alt: "مرطبان مربى مشمش" },
      { src: ASSETS.mounehMakdous, alt: "مكدوس باذنجان بالزيت" },
      { src: ASSETS.greenOlive, alt: "زيتون أخضر مملح" },
    ],
    contents: [
      { id: "jam", name: "مربى مشمش بلدي", quantity: "مرطبان (500 غ)", image: ASSETS.mounehApricotJam },
      { id: "makdous", name: "مكدوس بالزيت", quantity: "مرطبان (500 غ)", image: ASSETS.mounehMakdous },
      { id: "olives", name: "زيتون أخضر مملح", quantity: "مرطبان (500 غ)", image: ASSETS.greenOlive },
      { id: "pickles", name: "مخلل خيار", quantity: "مرطبان (500 غ)", image: ASSETS.yabraq },
      { id: "zaater", name: "زعتر بلدي", quantity: "كيس (250 غ)", image: ASSETS.zaater },
    ],
    relatedIds: ["apricot-jam", "maamoul-pistachio", "black-olives", "makdous"],
  },
}

export function findBox(id: string): BoxDetail | undefined {
  if (BOX_DETAILS[id]) return BOX_DETAILS[id]
  if (id.startsWith("winter-box-")) return BOX_DETAILS["mouneh-shami-box"]
  return undefined
}
