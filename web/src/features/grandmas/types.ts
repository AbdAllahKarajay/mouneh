import type { components } from "@/shared/types/api/schema"

export type GrandmaResponse = components["schemas"]["Grandma"]

export type GrandmaCardData = {
  id: string
  name: string
  description: string
  rating: number | null
  image?: string
  productsCount?: number
}
