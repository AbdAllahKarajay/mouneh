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
  coverImage?: string
  cardImage?: string
  grandma: {
    name: string
    avatar?: string
  }
  boxId: string
}
