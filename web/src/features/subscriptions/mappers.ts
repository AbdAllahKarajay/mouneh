import type { components } from "@/api/schema"
import { PLAN_COPY } from "@/features/subscriptions/data"
import type { SubscriptionPlanView } from "@/features/subscriptions/types"

function formatDuration(days: number) {
  if (days === 28) return "4 أسابيع"
  if (days === 365) return "12 شهراً"
  return days + " يوم"
}

export function toSubscriptionPlanView(plan: components["schemas"]["SubscriptionPlan"]): SubscriptionPlanView {
  const copy = PLAN_COPY[plan.plan_type]
  const duration = formatDuration(plan.duration_days)
  const count = plan.deliveries_count
  const deliveriesQuantity = count + (count >= 3 && count <= 10 ? " تسليمات" : " تسليمة")
  const [boxCover, ...boxGallery] = plan.box.images
  const coverImage = plan.image_url || boxCover?.image_url

  return {
    id: plan.id,
    type: plan.plan_type,
    name: plan.name,
    price: plan.price,
    badge: copy.badge,
    duration,
    cadence: copy.cadence,
    description: copy.description,
    deliveriesCount: count,
    deliveriesQuantity,
    deliveriesLabel: deliveriesQuantity + " (" + copy.frequency + ")",
    cardFacts: plan.plan_type === "weekly"
      ? ["عدد التسليمات: " + count + " (" + copy.frequency + ")"]
      : ["مدة الاشتراك: " + (plan.duration_days === 365 ? "سنة" : duration), deliveriesQuantity + " (" + copy.cadence + ")"],
    coverImage,
    cardImage: boxCover?.image_url || coverImage,
    gallery: [
      ...(coverImage ? [{ src: coverImage, alt: plan.box.name }] : []),
      ...boxGallery.filter((image) => image.image_url !== coverImage).map((image) => ({ src: image.image_url, alt: plan.box.name })),
    ],
    contents: (plan.box.box?.items ?? []).flatMap((item) => item.item_name
      ? [{ id: item.id, name: item.item_name, quantity: String(item.quantity) }]
      : []),
    grandma: { name: plan.grandma.name },
    boxId: plan.box.id,
  }
}
