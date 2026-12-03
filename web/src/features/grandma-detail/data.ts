import type { components } from "@/shared/types/api/schema"

type Schemas = components["schemas"]

export type VoiceMessageResponse = Schemas["VoiceMessagePublic"]
export type GrandmaDetailResponse = Schemas["GrandmaDetail"]

export type GrandmaRecipe = {
  id: string
  title: string
  description?: string | null
}

export type GrandmaDetail = {
  id: string
  name: string
  image?: string
  rating: number | null
  story?: string
  audio: (Pick<VoiceMessageResponse, "uuid"> & {
    title: string
    quote?: string
    duration?: string
  })[]
  recipes: readonly GrandmaRecipe[]
  productsCount?: number
  reviewsCount?: number
}
