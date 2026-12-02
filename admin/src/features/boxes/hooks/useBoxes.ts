/**
 * @hook useBoxes, useBox, useBoxLookups, useGrandmaContent, useVoiceMessages and their mutations
 * @feature boxes
 * @purpose Boxes screen data: the boxes list (search, status, page, limit in the URL), one box,
 *          the form lookups, a grandma's products and voice messages, and the saves.
 * @data boxesApi and shared reference data; a null id disables the query.
 * @rules - Saving a box refetches the boxes lists, that box and the grandma's products only.
 *        - Saving a recording refetches that grandma's recordings only. Uploads change no cache.
 * @uses useListParams, useListQuery, useSearchInput, useAppMutation, reference-data
 * @used-by BoxesPage, BoxFormDialog, BoxImagesDialog, VoiceMessagesPanel
 */
import { PERMISSIONS } from "@/app/config/permissions-config"
import { boxesApi } from "@/features/boxes/api/boxes.api"
import type { ProductInput, ProductStatus, VoiceMessageInput } from "@/features/boxes/types/box.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useAppMutation } from "@/shared/hooks/useAppMutation"
import { DEFAULT_LIMIT, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { usePermission } from "@/shared/hooks/usePermission"
import { useSearchInput } from "@/shared/hooks/useSearchInput"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { useCategories, useGrandmaOptions, useSeasons } from "@/shared/lib/reference/reference-data"
import { parseOneOf, parseText } from "@/shared/lib/url/param-parsers"
import { sharedLabels } from "@/shared/labels"

type Filters = { q?: string; status?: ProductStatus }
const STATUSES: readonly ProductStatus[] = ["draft", "active", "hidden"]
const SPEC: ListSpec<Filters> = {
  filters: {
    q: { param: "q", parse: parseText },
    status: { param: "status", parse: parseOneOf(STATUSES) },
  },
}
const DEFAULTS = { page: 1, limit: DEFAULT_LIMIT }

export function useBoxes() {
  const { query, updateFilters, setPage, correctPage, setLimit, hasFilters } = useListParams(SPEC)
  const search = useSearchInput(query.q ?? "", (q) => updateFilters({ q: q || undefined }))
  const list = useListQuery({
    params: query,
    defaults: DEFAULTS,
    key: queryKeys.boxes.list,
    fetchPage: boxesApi.list,
    policy: QUERY_POLICY.list,
    correctPage,
  })
  const setStatus = (status: ProductStatus | undefined) => updateFilters({ status })
  return { ...list, query, search, setStatus, setPage, setLimit, hasFilters }
}

export function useBox(boxId: string | null, { alwaysFresh = false } = {}) {
  return useApiQuery({
    queryKey: queryKeys.boxes.detail(boxId ?? ""),
    queryFn: (signal) => boxesApi.get(boxId ?? "", signal),
    policy: QUERY_POLICY.detail,
    enabled: boxId !== null,
    alwaysFresh,
  })
}

export function useBoxLookups() {
  const { can } = usePermission()
  return {
    grandmas: useGrandmaOptions(can(PERMISSIONS.grandmasView)),
    categories: useCategories(),
    seasons: useSeasons(),
  }
}

export function useGrandmaContent(grandmaId: string | null) {
  return useApiQuery({
    queryKey: queryKeys.grandmas.productsOf(grandmaId ?? ""),
    queryFn: (signal) => boxesApi.grandmaProducts(grandmaId ?? "", signal),
    policy: QUERY_POLICY.detail,
    enabled: grandmaId !== null,
  })
}

export function useVoiceMessages(grandmaId: string | null) {
  return useApiQuery({
    queryKey: queryKeys.grandmas.voiceMessages(grandmaId ?? ""),
    queryFn: (signal) => boxesApi.voiceMessages(grandmaId ?? "", signal),
    policy: QUERY_POLICY.detail,
    enabled: grandmaId !== null,
  })
}

const boxKeys = (boxId: string | null) => [
  queryKeys.boxes.lists(),
  ...(boxId ? [queryKeys.boxes.detail(boxId)] : []),
]

export function useSaveBox(boxId: string | null) {
  return useAppMutation({
    mutationFn: (body: ProductInput) => boxesApi.save(boxId, body),
    invalidates: (body) => [...boxKeys(boxId), queryKeys.grandmas.productsOf(body.grandma_id)],
    successMessage: sharedLabels.toasts.saved,
  })
}

export function useBoxImages(boxId: string) {
  const add = useAppMutation({
    mutationFn: (imageUrl: string) => boxesApi.addImage(boxId, imageUrl),
    invalidates: () => boxKeys(boxId),
    successMessage: sharedLabels.toasts.imageAdded,
  })
  const remove = useAppMutation({
    mutationFn: (imageId: string) => boxesApi.removeImage(boxId, imageId),
    invalidates: () => boxKeys(boxId),
    successMessage: sharedLabels.toasts.imageRemoved,
  })
  return { add: add.run, remove: remove.run, upload: boxesApi.uploadImage }
}

export function useSaveVoiceMessage(grandmaId: string) {
  const save = useAppMutation({
    mutationFn: ({ id, body }: { id: string | null; body: VoiceMessageInput }) =>
      boxesApi.saveVoiceMessage(grandmaId, id, body),
    invalidates: () => [queryKeys.grandmas.voiceMessages(grandmaId)],
    successMessage: sharedLabels.toasts.saved,
  })
  return { save: save.run, upload: boxesApi.uploadAudio }
}
