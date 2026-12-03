import { useQuery } from "@tanstack/react-query"
import { formatPrice } from "@/components/shared/product-detail/detail"
import { getPublicSettings } from "./api"

export function useFormatPrice() {
  const { data } = useQuery({
    queryKey: ["public-settings"],
    queryFn: ({ signal }) => getPublicSettings(signal),
    staleTime: 300_000,
  })
  return (value: number | string) => typeof value === "number" ? formatPrice(value, data?.currency) : value
}
