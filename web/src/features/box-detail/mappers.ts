import { useQueries } from "@tanstack/react-query"
import type { Schemas } from "@/api/contract"
import { getProduct } from "@/features/products/api"
import { ROUTES } from "@/lib/routes"
import type { BoxItem } from "./data"

export function useBoxContents(items: Schemas["BoxItem"][] = [], layout: "box" | "subscription" = "subscription"): BoxItem[] {
  const ids = [...new Set(items.flatMap(({ product_id }) => product_id ? [product_id] : []))]
  const products = useQueries({
    queries: ids.map((id) => ({
      queryKey: ["product", id],
      queryFn: ({ signal }: { signal: AbortSignal }) => getProduct(id, signal),
    })),
  })
  return items.map(({ id, product_id, item_name, quantity }) => {
    const linked = product_id ? products[ids.indexOf(product_id)] : undefined
    const product = linked?.data
    return {
      id,
      name: item_name || product?.name || (linked?.isPending ? "جاري تحميل المنتج…" : "منتج غير متاح"),
      quantity: layout === "subscription" || (Number.isFinite(quantity) && quantity > 0)
        ? String(quantity)
        : undefined,
      image: product?.images[0]?.image_url,
      href: product_id ? (product?.is_box ? ROUTES.box(product_id) : ROUTES.product(product_id)) : undefined,
    }
  })
}
