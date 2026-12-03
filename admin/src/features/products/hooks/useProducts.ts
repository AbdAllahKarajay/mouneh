import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { productsApi } from "@/features/products/api/products.api"
import { productLabels as L } from "@/features/products/labels"
import type { Availability, Fulfillment, ProductFilters, ProductInput, ProductStatus } from "@/features/products/types/product.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useAppMutation } from "@/shared/hooks/useAppMutation"
import { DEFAULT_LIMIT, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { usePermission } from "@/shared/hooks/usePermission"
import { useSearchInput } from "@/shared/hooks/useSearchInput"
import { toApiError } from "@/shared/lib/api/api-error"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { useCategories, useGrandmaOptions, usePublicGrandmaOptions, useSeasons } from "@/shared/lib/reference/reference-data"
import { parseId, parseOneOf, parseText } from "@/shared/lib/url/param-parsers"

export const parseProductStatus = parseOneOf<ProductStatus>(["draft", "active", "hidden"])
export const parseAvailability = parseOneOf<Availability>(["available", "made_to_order", "unavailable"])
export const parseFulfillment = parseOneOf<Fulfillment>(["ready", "made_to_order"])

const spec: ListSpec<ProductFilters> = {
  filters: {
    q: { param: "q", parse: parseText },
    status: { param: "status", parse: parseProductStatus },
    availability: { param: "availability", parse: parseAvailability },
    category_id: { param: "category_id", parse: parseId },
    grandma_id: { param: "grandma_id", parse: parseId },
  },
}
const defaults = { page: 1, limit: DEFAULT_LIMIT }
const productKeys = queryKeys.products

export function useProductPermissions() {
  const { can } = usePermission()
  const canEdit = can(PERMISSIONS.productsCreateEdit)
  const canPriceStock = canEdit && can(PERMISSIONS.productsManagePriceStock)
  return {
    canEdit,
    canCreate: canPriceStock,
    canPriceStock,
    canPublish: canEdit && can(PERMISSIONS.productsManageAvailabilityPublish),
  }
}

export function useProductFiltersLookups() {
  const { can } = usePermission()
  const adminGrandmas = can(PERMISSIONS.grandmasView)
  const admin = useGrandmaOptions(adminGrandmas, true)
  const publicOptions = usePublicGrandmaOptions(!adminGrandmas)
  return { categories: useCategories(), grandmas: adminGrandmas ? admin : publicOptions }
}

export function useProducts() {
  const { query, updateFilters, setPage, correctPage, setLimit, hasFilters } = useListParams(spec)
  const search = useSearchInput(query.q ?? "", (q) => updateFilters({ q: parseText(q) }))
  const list = useListQuery({
    params: query,
    defaults,
    key: productKeys.list,
    fetchPage: productsApi.list,
    policy: QUERY_POLICY.list,
    correctPage,
  })

  return { ...list, query, search, updateFilters, setPage, setLimit, hasFilters }
}

export function useProduct(id: string, alwaysFresh = false) {
  return useApiQuery({
    queryKey: productKeys.detail(id),
    queryFn: (signal) => productsApi.get(id, signal),
    policy: QUERY_POLICY.detail,
    alwaysFresh,
  })
}

export function useProductFormLookups() {
  return { ...useProductFiltersLookups(), seasons: useSeasons() }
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

export function useSaveProduct(id?: string) {
  return useAppMutation({
    mutationFn: ({ input, updatedAt }: { input: ProductInput; updatedAt?: string }) =>
      reportFailure(id ? productsApi.update(id, input, updatedAt) : productsApi.create(input)),
    invalidates: () => [
      productKeys.lists(),
      queryKeys.grandmas.products(),
      ...(id ? [productKeys.detail(id)] : []),
    ],
    successMessage: id ? L.saved : L.created,
  })
}

export function useChangeProductStatus() {
  return useAppMutation({
    mutationFn: ({ id, status }: { id: string; status: ProductStatus }) => reportFailure(productsApi.changeStatus(id, status)),
    invalidates: ({ id }) => [productKeys.lists(), productKeys.detail(id)],
    successMessage: L.statusSaved,
  })
}

export function useProductImages(id: string) {
  const client = useQueryClient()
  const imageKeys = [productKeys.lists(), productKeys.detail(id)]
  const save = useAppMutation({
    mutationFn: async ({ url, replacedId }: { url: string; replacedId?: string }) => {
      try {
        await reportFailure(productsApi.saveImage(id, url, replacedId))
      } catch (error) {
        // A failed request may have already attached the new image.
        for (const queryKey of imageKeys) void client.invalidateQueries({ queryKey })
        throw error
      }
    },
    invalidates: () => imageKeys,
  })
  const remove = useAppMutation({
    mutationFn: (imageId: string) => reportFailure(productsApi.deleteImage(id, imageId)),
    invalidates: () => imageKeys,
    successMessage: L.images.removed,
  })

  return { save: save.run, remove: remove.run, upload: (file: File) => reportFailure(productsApi.uploadImage(file)) }
}
