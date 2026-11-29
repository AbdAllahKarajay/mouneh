import { GRANDMAS_LIST } from "@/features/grandmas/data"
import type { ProductCategory } from "@/features/products/types"
import { ASSETS } from "@/lib/assets"

export type TopRecipe = {
  id: string
  name: string
  rating: number
  productId: string
}

export type GrandmaDetail = {
  id: string
  name: string
  image: string
  rating: number
  reviewsCount: number
  productsCount: number
  story: string
  audio: {
    title: string
    quote: string
    duration: string
    src?: string
  }
  topRecipes: readonly TopRecipe[]
}

export const PRODUCT_TABS: readonly { id: ProductCategory; label: string }[] = [
  { id: "cooked", label: "طبخات" },
  { id: "mouneh", label: "مونة" },
  { id: "boxes", label: "صناديق" },
]

export function findGrandmaDetail(id: string): GrandmaDetail | undefined {
  const base = GRANDMAS_LIST.find((grandma) => grandma.id === id)
  if (!base) return undefined

  const short = base.name.replace("تيتة ", "")

  return {
    id: base.id,
    name: base.name,
    image: ASSETS.grandmaProfile,
    rating: 4.8,
    reviewsCount: 126,
    productsCount: base.productsCount,
    story: `تستيقظ الجدّة ${short} مع الفجر لتفقد مرطبانات المكدوس ومربى الورد في شرفة بيتها بالزبداني. بعد تقاعدها وزواج أبنائها وسفرهم، وجدت في «مونة الجدّات» عائلة كبيرة تشتاق لنفسها في الطبخ، وتنتظر رسائلها الصوتية مع كل صندوق.`,
    audio: {
      title: `اسمع ${base.name}`,
      quote: "«تيتا طبخت... وانت عليك تاكل»",
      duration: "٠٢:٢٠",
    },
    topRecipes: [
      { id: "warak-enab", name: "ورق عنب", rating: 4.8, productId: "warak-enab" },
      { id: "maqluba", name: "مقلوبة", rating: 4.9, productId: "maqluba" },
      { id: "apricot-jam", name: "مربى مشمش", rating: 4.8, productId: "apricot-jam" },
    ],
  }
}