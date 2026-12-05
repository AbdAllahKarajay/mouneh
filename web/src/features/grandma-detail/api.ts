import { skipToken, useQuery } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { apiClient as http } from "@/shared/api/api-client"
import type { components, operations } from "@/shared/types/api/schema"
import { useProductFeed } from "@/features/products/api"
import { getGrandmaResource, grandmaOptions } from "@/features/grandmas/api"
import { toCardData } from "@/features/products/mappers"
import type { VoiceMessageResponse } from "./data"
import { toGrandmaDetail } from "./mappers"

type ListProducts = operations["listProducts"]

export const isNotFound = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404

export async function getGrandma(id: string, signal?: AbortSignal) {
  return toGrandmaDetail(await getGrandmaResource(id, signal))
}

export function useGrandma(id: string) {
  return useQuery({
    ...grandmaOptions(id),
    select: toGrandmaDetail,
  })
}

export async function getVoiceMessage(uuid: string, signal?: AbortSignal) {
  const { data } = await http.get<VoiceMessageResponse>(`/voice-messages/${encodeURIComponent(uuid)}`, { signal, authenticated: false })
  return data
}

export function useVoiceMessage(uuid?: string) {
  return useQuery({
    queryKey: ["voice-message", uuid],
    queryFn: uuid ? ({ signal }) => getVoiceMessage(uuid, signal) : skipToken,
  })
}

const selectCards = (products: components["schemas"]["Product"][]) => products.map(toCardData)

export function useGrandmaProducts(
  grandmaId: string,
  categoryId: string | undefined,
  query: string | null
) {
  const params = {
    grandma_id: grandmaId,
    category_id: categoryId,
    q: query || undefined,
  } satisfies ListProducts["parameters"]["query"]

  return useProductFeed(params, {
    enabled: Boolean(grandmaId) && categoryId !== undefined && query !== null,
    select: selectCards,
  })
}
