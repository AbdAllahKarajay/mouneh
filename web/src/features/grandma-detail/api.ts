import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { apiClient as http } from "@/shared/api/api-client"
import type { operations } from "@/shared/types/api/schema"
import { listAllProducts } from "@/features/products/api"
import { toCardData } from "@/features/products/mappers"
import type { GrandmaDetailResponse, VoiceMessageResponse } from "./data"
import { toGrandmaDetail } from "./mappers"

type ListProducts = operations["listProducts"]

export const isNotFound = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404

const retryPublicResource = (count: number, error: unknown) => !isNotFound(error) && count < 2

export async function getGrandma(id: string, signal?: AbortSignal) {
  const { data } = await http.get<GrandmaDetailResponse>(`/grandmas/${encodeURIComponent(id)}`, { signal, authenticated: false })
  return toGrandmaDetail(data)
}

export function useGrandma(id: string) {
  return useQuery({
    queryKey: ["grandma", id],
    queryFn: ({ signal }) => getGrandma(id, signal),
    retry: retryPublicResource,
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
    retry: retryPublicResource,
  })
}

export function useGrandmaProducts(
  grandmaId: string,
  categoryId: string | undefined,
  query: string
) {
  const params = {
    grandma_id: grandmaId,
    category_id: categoryId,
    q: Array.from(query.trim()).slice(0, 100).join("") || undefined,
    limit: 100,
  } satisfies ListProducts["parameters"]["query"]

  return useQuery({
    queryKey: ["grandma-products", params],
    enabled: Boolean(grandmaId) && categoryId !== undefined,
    queryFn: async ({ signal }) => {
      const data = await listAllProducts(params, signal)
      return data.map(toCardData)
    },
    placeholderData: keepPreviousData,
  })
}
