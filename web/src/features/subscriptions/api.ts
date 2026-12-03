import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiErrorMessage, request, type Body, type Query } from "@/api/contract"
import type { components } from "@/shared/types/api/schema"
import { isNotFound } from "@/features/grandma-detail/api"
import { toSubscriptionPlanView } from "@/features/subscriptions/mappers"
import { listPaymentMethods } from "@/features/checkout/api"
import { createPayment } from "@/features/payments/api"
import { useAuthStore } from "@/shared/auth/auth-store"
import { QUERY_POLICY, queryKeys } from "@/shared/api"

type Schemas = components["schemas"]
type SubscriptionCheckout = {
  subscription: Schemas["Subscription"]
  transaction?: Schemas["PaymentTransaction"]
}

const subscriptionCheckoutKey = (userId: string | undefined, id: string) => ["customer", userId, "subscription", id] as const
export const subscriptionPaymentKey = (subscriptionId: string) => ["subscription-payment", subscriptionId] as const

export function listSubscriptionPlans(params?: Query<"listSubscriptionPlans">, signal?: AbortSignal) {
  return request<"listSubscriptionPlans">("get", "/subscription-plans", { params, signal })
}

export function getSubscriptionPlan(id: string, signal?: AbortSignal) {
  return request<"getSubscriptionPlan">("get", "/subscription-plans/" + encodeURIComponent(id), { signal })
}

export function createSubscription(data: Body<"createSubscription">) {
  return request<"createSubscription">("post", "/subscriptions", { data, authenticated: true })
}

export function listMySubscriptions(params?: Query<"listMySubscriptions">, signal?: AbortSignal) {
  return request<"listMySubscriptions">("get", "/subscriptions", { params, signal, authenticated: true })
}

export function getMySubscription(id: string, signal?: AbortSignal) {
  return request<"getMySubscription">("get", `/subscriptions/${encodeURIComponent(id)}`, { signal, authenticated: true })
}

export function requestSubscriptionCancellation(id: string, data?: Body<"requestSubscriptionCancellation">) {
  return request<"requestSubscriptionCancellation">("post", `/subscriptions/${encodeURIComponent(id)}/cancellation-requests`, { data, authenticated: true })
}

export function useSubscriptionPlans() {
  return useQuery({
    queryKey: ["subscription-plans"],
    queryFn: async ({ signal }) => {
      const plans = []
      for (let page = 1; ; page++) {
        const { data, meta } = await listSubscriptionPlans({ page, limit: 100 }, signal)
        plans.push(...data.map(toSubscriptionPlanView))
        if (page >= meta.total_pages) return plans
      }
    },
  })
}

export function useSubscriptionPlan(planId: string) {
  return useQuery({
    queryKey: ["subscription-plan", planId],
    enabled: Boolean(planId),
    queryFn: async ({ signal }) => toSubscriptionPlanView(await getSubscriptionPlan(planId, signal)),
    retry: (count, error) => !isNotFound(error) && count < 2,
  })
}

export function usePaymentMethods() {
  return useQuery({
    ...QUERY_POLICY.reference,
    queryKey: queryKeys.paymentMethods,
    queryFn: ({ signal }) => listPaymentMethods(signal),
    select: (data) => data.filter((method) => method.type === "electronic" && method.is_active),
  })
}

export function useCreateSubscription() {
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)
  return useMutation({
    retry: false,
    mutationFn: createSubscription,
    onSuccess: (subscription) => {
      if (subscription.status === "pending_payment") {
        queryClient.setQueryData<SubscriptionCheckout>(subscriptionCheckoutKey(userId, subscription.id), { subscription })
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.all(userId) })
    },
  })
}

export function usePendingSubscription(subscriptionId: string) {
  const userId = useAuthStore((state) => state.user?.id)
  return useQuery<SubscriptionCheckout>({
    queryKey: subscriptionCheckoutKey(userId, subscriptionId),
    enabled: Boolean(subscriptionId && userId),
    queryFn: async ({ signal }) => {
      const subscription = await getMySubscription(subscriptionId, signal)
      const transactions = subscription.payment_transactions ?? []
      return { subscription, transaction: transactions.find(({ status }) => status !== "failed") ?? transactions.at(-1) }
    },
  })
}

export function useInitiatePayment(subscriptionId: string) {
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)
  return useMutation({
    mutationKey: subscriptionPaymentKey(subscriptionId),
    retry: false,
    mutationFn: (payment_method_id: string) => createPayment({ payment_method_id, subscription_id: subscriptionId }),
    onSuccess: ({ transaction }) => {
      queryClient.setQueryData<SubscriptionCheckout>(subscriptionCheckoutKey(userId, subscriptionId), (checkout) =>
        checkout && { ...checkout, transaction },
      )
    },
  })
}

export const getSubscriptionErrorMessage = apiErrorMessage
