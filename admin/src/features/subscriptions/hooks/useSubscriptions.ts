import { useMemo, useState } from "react"
import { toast } from "sonner"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { plansApi, subscriptionLookupsApi, subscriptionsApi } from "@/features/subscriptions/api/subscriptions.api"
import { subscriptionLabels as L } from "@/features/subscriptions/labels"
import type {
  CancellationFilters, DeliveryFilters, DeliveryUpdate, PlanFilters, PlanInput, PlanStatus, RefundInput, SubscriptionFilters,
} from "@/features/subscriptions/types/subscription.types"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useAppMutation } from "@/shared/hooks/useAppMutation"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { DEFAULT_LIMIT, PAGE_SIZES, useListParams, type ListSpec } from "@/shared/hooks/useListParams"
import { useListQuery } from "@/shared/hooks/useListQuery"
import { usePermission } from "@/shared/hooks/usePermission"
import { toApiError } from "@/shared/lib/api/api-error"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys, type QueryParams } from "@/shared/lib/query/query-keys"
import { useGrandmaOptions, usePublicGrandmaOptions, useSeasons } from "@/shared/lib/reference/reference-data"
import { parseDate, parseId, parseOneOf, parseText } from "@/shared/lib/url/param-parsers"
import type { PaginatedResponse, PaginationParams } from "@/shared/types/pagination"

export const parsePlanType = parseOneOf(["weekly", "seasonal"])
export const parsePlanStatus = parseOneOf(["active", "unavailable"])
export const parseSubscriptionStatus = parseOneOf(["pending_payment", "active", "completed", "cancelled"])
export const parseDeliveryStatus = parseOneOf(["scheduled", "preparing", "delivered", "cancelled"])
export const parseCancellationStatus = parseOneOf(["pending", "approved", "rejected"])

const planSpec: ListSpec<PlanFilters> = {
  filters: {
    plan_type: { param: "type", parse: parsePlanType },
    grandma_id: { param: "grandma", parse: parseId },
    availability_status: { param: "status", parse: parsePlanStatus },
  },
}
const subscriptionSpec: ListSpec<SubscriptionFilters> = {
  filters: {
    status: { param: "status", parse: parseSubscriptionStatus },
    plan_id: { param: "plan", parse: parseId },
    grandma_id: { param: "grandma", parse: parseId },
    customer_id: { param: "customer", parse: parseId },
  },
}
const deliverySpec: ListSpec<DeliveryFilters> = {
  filters: {
    status: { param: "status", parse: parseDeliveryStatus },
    subscription_id: { param: "subscription", parse: parseId },
    date_from: { param: "from", parse: parseDate },
    date_to: { param: "to", parse: parseDate },
  },
}
const cancellationSpec: ListSpec<CancellationFilters> = {
  filters: { status: { param: "status", parse: parseCancellationStatus } },
}
const defaults = { page: 1, limit: DEFAULT_LIMIT }
const planKeys = queryKeys.subscriptionPlans
const subscriptionKeys = queryKeys.subscriptions

function usePagedList<T, F extends object>(
  spec: ListSpec<F>,
  key: (params: QueryParams) => readonly unknown[],
  fetchPage: (params: F & PaginationParams, signal: AbortSignal) => Promise<PaginatedResponse<T>>,
  defaultParams: Partial<F & PaginationParams>,
) {
  const params = useListParams(spec)
  const list = useListQuery({
    params: params.query, defaults: defaultParams, key, fetchPage, policy: QUERY_POLICY.list, correctPage: params.correctPage,
  })
  const pagination = list.data && {
    page: params.query.page,
    pageSize: params.query.limit,
    total: list.data.meta.total,
    onPageChange: params.setPage,
    onPageSizeChange: params.setLimit,
    pageSizeOptions: PAGE_SIZES,
  }
  return { ...params, ...list, pagination }
}

export function usePlanList() {
  return usePagedList(planSpec, planKeys.list, plansApi.list, defaults)
}

export function useSubscriptionList() {
  return usePagedList(subscriptionSpec, subscriptionKeys.list, subscriptionsApi.list, defaults)
}

export function useDeliveryList() {
  return usePagedList(deliverySpec, subscriptionKeys.deliveryList, subscriptionsApi.deliveries, defaults)
}

export function useCancellationList() {
  return usePagedList(cancellationSpec, subscriptionKeys.cancellationList, subscriptionsApi.cancellations, defaults)
}

export function usePlan(id: string, alwaysFresh = false) {
  return useApiQuery({
    queryKey: planKeys.detail(id), queryFn: (signal) => plansApi.get(id, signal), policy: QUERY_POLICY.detail, alwaysFresh,
  })
}

export function useSubscription(id: string) {
  return useApiQuery({
    queryKey: subscriptionKeys.detail(id), queryFn: (signal) => subscriptionsApi.get(id, signal), policy: QUERY_POLICY.detail,
  })
}

export function usePlanGrandmas() {
  const { can } = usePermission()
  const admin = can(PERMISSIONS.grandmasView)
  const adminOptions = useGrandmaOptions(admin, true)
  const publicOptions = usePublicGrandmaOptions(!admin)
  return admin ? adminOptions : publicOptions
}

export function usePlanSeasons() {
  const { can } = usePermission()
  const admin = can(PERMISSIONS.productsView) || can(PERMISSIONS.productsCreateEdit)
  const adminOptions = useSeasons(admin)
  const publicOptions = useApiQuery({
    queryKey: planKeys.publicSeasons(), queryFn: subscriptionLookupsApi.publicSeasons,
    policy: QUERY_POLICY.taxonomy, enabled: !admin,
  })
  return admin ? adminOptions : publicOptions
}

export function usePlanBoxes(grandmaId: string) {
  const { can } = usePermission()
  const admin = can(PERMISSIONS.productsView)
  return useApiQuery({
    queryKey: planKeys.boxes(grandmaId, admin),
    queryFn: (signal) => subscriptionLookupsApi.boxes(grandmaId, admin, signal),
    policy: QUERY_POLICY.list,
    enabled: Boolean(grandmaId),
  })
}

export function usePlanOptions() {
  return useApiQuery({ queryKey: planKeys.options(), queryFn: subscriptionLookupsApi.plans, policy: QUERY_POLICY.list })
}

export function useCustomerSearch() {
  const [text, setText] = useState("")
  const [paging, setPaging] = useState({ q: "", page: 1 })
  const q = useDebouncedValue(parseText(text) ?? "")
  const page = paging.q === q ? paging.page : 1
  const params = useMemo(() => ({ q: q || undefined, page, limit: 10 }), [page, q])
  const query = useListQuery({
    params, defaults: { page: 1, limit: 10 }, key: subscriptionKeys.customerSearch,
    fetchPage: subscriptionLookupsApi.customers, policy: QUERY_POLICY.list,
    correctPage: (next) => setPaging({ q, page: next }),
  })
  return { ...query, page, search: { value: text, onChange: setText }, setPage: (next: number) => setPaging({ q, page: next }) }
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

const planChangeKeys = (id: string) => [
  planKeys.lists(), planKeys.options(), planKeys.detail(id),
  subscriptionKeys.lists(), subscriptionKeys.details(), queryKeys.customers.subscriptionLists(),
]

export function useSavePlan(planId?: string, updatedAt?: string) {
  return useAppMutation({
    mutationFn: (input: PlanInput) =>
      reportFailure(planId ? plansApi.update(planId, input, updatedAt) : plansApi.create(input)),
    invalidates: () => planId ? planChangeKeys(planId) : [planKeys.lists(), planKeys.options()],
    successMessage: L.plan.saved,
  })
}

export function usePlanActions(id: string) {
  const setStatus = useAppMutation({
    mutationFn: (status: PlanStatus) => reportFailure(plansApi.setStatus(id, status)),
    invalidates: () => planChangeKeys(id),
    successMessage: L.plan.statusSaved,
  })
  const remove = useAppMutation({
    mutationFn: () => reportFailure(plansApi.remove(id)),
    invalidates: () => [planKeys.lists(), planKeys.options(), planKeys.detail(id)],
    successMessage: L.plan.removed,
  })
  return { setStatus: setStatus.run, remove: remove.run }
}

const subscriptionChangeKeys = (id: string) => [
  subscriptionKeys.lists(), subscriptionKeys.detail(id), subscriptionKeys.deliveries(),
  queryKeys.customers.subscriptionLists(), queryKeys.dashboard(),
]

export function useUpdateDelivery(subscriptionId: string, deliveryId: string) {
  return useAppMutation({
    mutationFn: (status: DeliveryUpdate["status"]) => reportFailure(subscriptionsApi.updateDelivery(deliveryId, { status })),
    invalidates: () => subscriptionChangeKeys(subscriptionId),
    successMessage: L.delivery.statusSaved,
  })
}

export function useReviewCancellation(subscriptionId: string, requestId: string, approve: boolean) {
  return useAppMutation({
    mutationFn: (refund?: RefundInput) => reportFailure(subscriptionsApi.review(requestId, refund)),
    invalidates: () => [subscriptionKeys.cancellations(), ...subscriptionChangeKeys(subscriptionId)],
    successMessage: approve ? L.cancellation.approved : L.cancellation.rejected,
  })
}

export function useRecordRefund(subscriptionId: string) {
  return useAppMutation({
    mutationFn: (refund: RefundInput) => reportFailure(subscriptionsApi.refund(subscriptionId, refund)),
    invalidates: () => [subscriptionKeys.detail(subscriptionId)],
    successMessage: L.refund.saved,
  })
}

