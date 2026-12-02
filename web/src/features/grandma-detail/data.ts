import type { components } from "@/api/schema"
import type { ProductCategory } from "@/features/products/types"

export type GrandmaRecipe = {
  id: string
  title: string
}

export type GrandmaDetail = {
  id: string
  name: string
  image?: string
  rating: number | null
  story?: string
  audio?: Pick<components["schemas"]["VoiceMessagePublic"], "uuid"> & {
    title: string
    src: string
    publicUrl: components["schemas"]["VoiceMessagePublic"]["public_url"]
    quote?: string
    duration?: string
  }
  recipes: readonly GrandmaRecipe[]
  productsCount?: number
  reviewsCount?: number
}

export const PRODUCT_TABS: readonly { id: ProductCategory; label: string }[] = [
  { id: "cooked", label: "طبخات" },
  { id: "mouneh", label: "مونة" },
  { id: "boxes", label: "صناديق" },
]
