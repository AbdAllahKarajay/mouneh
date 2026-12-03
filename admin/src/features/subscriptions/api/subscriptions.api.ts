import { subscriptionLabels as L } from "@/features/subscriptions/labels"
import type {
  Cancellation, CancellationFilters, Delivery, DeliveryFilters, DeliveryUpdate, LookupOption,
  Plan, PlanFilters, PlanInput, PlanStatus, RefundInput, Subscription, SubscriptionFilters,
} from "@/features/subscriptions/types/subscription.types"
import { apiRequest } from "@/shared/lib/api/api-client"
import { ApiError } from "@/shared/lib/api/api-error"
import type { ApiSchema } from "@/shared/types/api"
import type { PaginatedResponse, PaginationParams } from "@/shared/types/pagination"

const plans = "/admin/subscription-plans"
const subscriptions = "/admin/subscriptions"
const deliveries = "/admin/subscription-deliveries"
const cancellations = "/admin/subscription-cancellation-requests"
const byId = (collection: string, id: string) => `${collection}/${encodeURIComponent(id)}`

async function readPlan(id: string, signal?: AbortSignal) {
  return apiRequest<Plan>({ method: "GET", url: byId(plans, id), signal })
}

function updatePlan(id: string, data: PlanInput) {
  return apiRequest<Plan>({ method: "PUT", url: byId(plans, id), data })
}

export function toPlanInput(plan: Plan): PlanInput {
  return {
    grandma_id: plan.grandma.id,
    box_id: plan.box.id,
    season_id: plan.season_id ?? null,
    name: plan.name,
    plan_type: plan.plan_type,
    price: plan.price,
    duration_days: plan.duration_days,
    deliveries_count: plan.deliveries_count,
    availability_status: plan.availability_status,
    image_url: plan.image_url ?? undefined,
  }
}

export const plansApi = {
  list: (params: PlanFilters & PaginationParams, signal?: AbortSignal) =>
    apiRequest<ApiSchema<"AdminSubscriptionPlanPage">>({ method: "GET", url: plans, params, signal }),
  get: readPlan,
  create: (data: PlanInput) => apiRequest<Plan>({ method: "POST", url: plans, data }),
  async update(id: string, data: PlanInput, updatedAt?: string) {
    if (updatedAt && (await readPlan(id)).updated_at !== updatedAt) {
      throw new ApiError("conflict", { message: L.plan.stale })
    }
    return updatePlan(id, data)
  },
  async setStatus(id: string, status: PlanStatus) {
    const plan = await readPlan(id)
    if (plan.availability_status === status) return plan
    // PUT replaces the full plan, including its optional image and season.
    return updatePlan(id, { ...toPlanInput(plan), availability_status: status })
  },
  remove: (id: string) => apiRequest<void>({ method: "DELETE", url: byId(plans, id) }),
  async upload(file: File) {
    const data = new FormData()
    data.append("file", file)
    const result = await apiRequest<ApiSchema<"MediaUploadResult">>({ method: "POST", url: "/admin/uploads/images", data })
    return result.url
  },
}

export const subscriptionsApi = {
  list: (params: SubscriptionFilters & PaginationParams, signal?: AbortSignal) =>
    apiRequest<ApiSchema<"AdminSubscriptionPage">>({ method: "GET", url: subscriptions, params, signal }),
  get: (id: string, signal?: AbortSignal) =>
    apiRequest<Subscription>({ method: "GET", url: byId(subscriptions, id), signal }),
  deliveries: (params: DeliveryFilters & PaginationParams, signal?: AbortSignal) =>
    apiRequest<ApiSchema<"SubscriptionDeliveryPage">>({ method: "GET", url: deliveries, params, signal }),
  updateDelivery: (id: string, data: DeliveryUpdate) =>
    apiRequest<Delivery>({ method: "PATCH", url: byId(deliveries, id), data }),
  cancellations: (params: CancellationFilters & PaginationParams, signal?: AbortSignal) =>
    apiRequest<ApiSchema<"CancellationRequestPage">>({ method: "GET", url: cancellations, params, signal }),
  review: (id: string, refund?: RefundInput) =>
    apiRequest<Cancellation>({ method: "POST", url: `${byId(cancellations, id)}/${refund ? "approve" : "reject"}`, data: refund }),
  refund: (id: string, data: RefundInput) =>
    apiRequest<ApiSchema<"Refund">>({ method: "POST", url: `${byId(subscriptions, id)}/refunds`, data }),
}

async function allOptions(url: string, filters: Readonly<Record<string, string | boolean>>, signal: AbortSignal) {
  const options = new Map<string, LookupOption>()
  for (let page = 1; ; page++) {
    const result = await apiRequest<PaginatedResponse<LookupOption>>({
      method: "GET", url, params: { ...filters, page, limit: 100 }, signal,
    })
    for (const { id, name } of result.data) options.set(id, { id, name })
    if (page >= result.meta.total_pages) return [...options.values()]
  }
}

export const subscriptionLookupsApi = {
  plans: (signal: AbortSignal) => allOptions(plans, {}, signal),
  publicSeasons: (signal: AbortSignal) => allOptions("/seasons", {}, signal),
  async boxes(grandmaId: string, admin: boolean, signal: AbortSignal) {
    const filters = { is_box: true, grandma_id: grandmaId }
    if (admin) return allOptions("/admin/products", filters, signal)

    const pages = await Promise.all(["regular", "shipping", "event"].map((channel) =>
      allOptions("/products", { ...filters, channel }, signal),
    ))
    return [...new Map(pages.flat().map((box) => [box.id, box])).values()]
  },
  async customers(params: PaginationParams & { q?: string }, signal: AbortSignal) {
    const { data, meta } = await apiRequest<PaginatedResponse<ApiSchema<"User">>>({
      method: "GET", url: "/admin/customers", params, signal,
    })
    return { data: data.map(({ id, first_name, last_name, phone }) => ({ id, first_name, last_name, phone })), meta }
  },
}
