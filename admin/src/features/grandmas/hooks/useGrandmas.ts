import { toast } from "sonner"

import { grandmasApi } from "@/features/grandmas/api/grandmas.api"
import { grandmasLabels } from "@/features/grandmas/labels"
import type { GrandmaFilters, GrandmaInput, GrandmaStatus } from "@/features/grandmas/types/grandma.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useAppMutation } from "@/shared/hooks/useAppMutation"
import { DEFAULT_LIMIT, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { useSearchInput } from "@/shared/hooks/useSearchInput"
import { toApiError } from "@/shared/lib/api/api-error"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { parseOneOf, parseText } from "@/shared/lib/url/param-parsers"

export const parseGrandmaStatus = parseOneOf<GrandmaStatus>(["pending", "active", "unavailable"])

const spec: ListSpec<GrandmaFilters> = {
  filters: { q: { param: "q", parse: parseText }, status: { param: "status", parse: parseGrandmaStatus } },
}
const defaults = { page: 1, limit: DEFAULT_LIMIT }
const grandmaKeys = queryKeys.grandmas

export function useGrandmas() {
  const { query, updateFilters, setPage, correctPage, setLimit, hasFilters } = useListParams(spec)
  const search = useSearchInput(query.q ?? "", (q) => updateFilters({ q: parseText(q) }))
  const list = useListQuery({
    params: query,
    defaults,
    key: grandmaKeys.list,
    fetchPage: grandmasApi.list,
    policy: QUERY_POLICY.list,
    correctPage,
  })

  return { ...list, query, search, updateFilters, setPage, setLimit, hasFilters }
}

export function useGrandma(id: string, alwaysFresh: boolean) {
  return useApiQuery({
    queryKey: grandmaKeys.detail(id),
    queryFn: (signal) => grandmasApi.get(id, signal),
    policy: QUERY_POLICY.detail,
    alwaysFresh,
  })
}

async function reportFailure<T>(request: Promise<T>) {
  try {
    return await request
  } catch (error) {
    const apiError = toApiError(error)
    toast.error(apiError.message)
    throw apiError
  }
}

export function useSaveGrandma(id: string | null) {
  return useAppMutation({
    mutationFn: (input: GrandmaInput) => reportFailure(grandmasApi.save(id, input)),
    invalidates: () => [grandmaKeys.lists(), grandmaKeys.options(), ...(id === null ? [] : [grandmaKeys.detail(id)])],
    successMessage: id === null ? grandmasLabels.created : grandmasLabels.updated,
  })
}

export function useGrandmaActions() {
  const changeStatus = useAppMutation({
    mutationFn: ({ id, status }: { id: string; status: GrandmaStatus }) => reportFailure(grandmasApi.changeStatus(id, status)),
    invalidates: ({ id }) => [grandmaKeys.lists(), grandmaKeys.detail(id)],
    successMessage: grandmasLabels.statusChanged,
  })
  const setOfMonth = useAppMutation({
    mutationFn: (id: string) => reportFailure(grandmasApi.setOfMonth(id)),
    invalidates: () => [grandmaKeys.lists(), grandmaKeys.details()],
    successMessage: grandmasLabels.ofMonthSet,
  })

  return { changeStatus: changeStatus.run, setOfMonth: setOfMonth.run }
}
