import type { DetailImage } from "@/components/shared/product-detail/detail"
import type { Schemas } from "@/api/contract"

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
  contents: Schemas["BoxItem"][]
  available: boolean
  coverImage?: string
  cardImage?: string
  grandma: {
    name: string
    avatar?: string
  }
  boxId: string
}
