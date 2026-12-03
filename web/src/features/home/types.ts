import type { GrandmaCardData } from "@/features/grandmas/types"

export type GrandmaOfMonth = GrandmaCardData & {
  story?: string
}

export type SeasonBox = {
  id: string
  title: string
  grandmaName: string
  rating: number | null
  price: number | string
  tags: string[]
  description?: string
  image?: string
}
