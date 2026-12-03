import { useQuery } from "@tanstack/react-query"
import type { Schemas } from "@/api/contract"
import { listProducts } from "@/features/products/api"
import { toRelatedCards } from "./mappers"

export function useRelatedProducts(product?: Schemas["Product"]) {
  const grandmaId = product?.grandma.id
  const channel = product?.channels.regular ? "regular" : product?.channels.event ? "event" : "shipping"
  return useQuery({
    queryKey: ["related-products", product?.id, grandmaId, channel],
    enabled: Boolean(product),
    queryFn: async ({ signal }) => {
      if (!product) return []
      const { data } = await listProducts({ grandma_id: grandmaId, channel, limit: 5 }, signal)
      return toRelatedCards(data, product.id)
    },
  })
}
