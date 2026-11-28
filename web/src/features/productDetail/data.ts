import type { ProductCardData } from "@/components/shared/ProductCard"
import { ASSETS } from "@/lib/assets"

export type OrderChannel = "regular" | "shipping" | "events"

export const CHANNEL_LABELS: Record<OrderChannel, string> = {
  regular: "شراء عادي",
  shipping: "شحن خارجي",
  events: "للمناسبات",
}

export type ProductDetail = {
  id: string
  name: string
  category: { label: string; href: string }
  badge: string
  grandma: { id: string; name: string; image: string }
  rating: number
  reviewsCount: number
  /** السعر كرقم لحساب المجموع */
  price: number
  unit: string
  description: string
  prepDays: number
  facts: readonly { label: string; value: string }[]
  /** القناة غير المتاحة تظهر رمادية وغير قابلة للنقر */
  channels: Record<OrderChannel, boolean>
  /** أول صورة = الصورة الكبيرة الافتراضية */
  images: readonly { src: string; alt: string }[]
  relatedIds: readonly string[]
}

export function formatPrice(value: number) {
  return `${value.toLocaleString("en-US")} ل.س`
}

/** منتجات تظهر في قسم "منتجات أخرى" فقط ولا تظهر في صفحة المنتجات */
export const DETAIL_ONLY_PRODUCTS: readonly ProductCardData[] = [
  {
    id: "makdous",
    name: "مكدوس",
    grandmaName: "أم خالد",
    rating: 4.9,
    price: "125,000 ل.س",
    unit: "مرطبان (800 غ)",
    availability: "available",
    image: ASSETS.mounehMakdous,
  },
]

export const PRODUCT_DETAILS: Record<string, ProductDetail> = {
  "warak-enab": {
    id: "warak-enab",
    name: "ورق عنب على الطريقة الشامية",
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