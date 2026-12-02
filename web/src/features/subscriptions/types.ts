import type { DetailImage } from "@/components/shared/product-detail/detail"
import type { BoxItem } from "@/features/box-detail/data"

export type SubscriptionPlanView = {
  id: string
  type: "weekly" | "seasonal"
  name: string
  price: number
  badge: string
  duration: string
  cadence: string
  description: string
  deliveriesLabel: string
  deliveriesCount: number
  deliveriesQuantity: string
  cardFacts: string[]
  gallery: DetailImage[]
  contents: BoxItem[]
  coverImage?: string
  cardImage?: string
  grandma: {
    name: string
    avatar?: string
  }
  boxId: string
}
