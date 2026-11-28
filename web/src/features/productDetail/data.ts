import type {
  ChannelAvailability,
  DetailImage,
  DetailSummaryData,
} from "@/components/shared/product-detail/detail"
import { ASSETS } from "@/lib/assets"

export type ProductDetail = DetailSummaryData & {
  id: string
  shortName: string
  category: { label: string; href: string }
  prepDays: number
  channels: ChannelAvailability
  images: readonly DetailImage[]
  relatedIds: readonly string[]
}

export const PRODUCT_DETAILS: Record<string, ProductDetail> = {
  "warak-enab": {
    id: "warak-enab",
    name: "ورق عنب على الطريقة الشامية",
    shortName: "ورق عنب",
    category: { label: "طبخات", href: "/products?category=cooked" },
    badge: "يُحضَّر عند الطلب",
    grandma: {
      id: "um-ahmad-1",
      name: "تيتة أم أحمد",
      image: ASSETS.grandmaPortrait,
    },
    rating: 4.8,
    reviewsCount: 126,
    price: 380000,
    unit: "كيلو",
    description:
      "ورق عنب ملفوف بعناية، بحشوة الأرز والنكهات الشامية الأصيلة، محضّر على طريقة ستّنا.",
    prepDays: 3,
    facts: [
      { label: "مدة التحضير", value: "3 أيام" },
      { label: "الجدولة", value: "طلب مجدول إلزامياً" },
      { label: "التخزين", value: "يحفظ مبردًا" },
    ],
    channels: { regular: true, shipping: true, events: true },
    images: [
      { src: ASSETS.dishWaraqEnieb, alt: "ورق عنب ملفوف مع الليمون ورمان وبقدونس" },
      { src: ASSETS.warakEnabFilling, alt: "ورق عنب محشو بالأرز والنكهات الشامية" },
      { src: ASSETS.warakEnabPrep, alt: "تحضير ورق العنب قبل اللف" },
    ],
    relatedIds: ["apricot-jam", "maamoul-pistachio", "black-olives", "makdous"],
  },
}