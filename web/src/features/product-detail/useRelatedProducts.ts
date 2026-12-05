import { useQuery } from "@tanstack/react-query"
import type { Schemas } from "@/api/contract"
import { productPageOptions } from "@/features/products/queries"
import { toRelatedCards } from "./mappers"

export function useRelatedProducts(product?: Schemas["Product"]) {
  const channel = product?.channels.regular ? "regular" : product?.channels.event ? "event" : "shipping"
  return useQuery({
    ...productPageOptions({ grandma_id: product?.grandma.id, channel, limit: 5 }),
    enabled: Boolean(product),
    select: ({ data }) => product ? toRelatedCards(data, product.id) : [],
  })
}
