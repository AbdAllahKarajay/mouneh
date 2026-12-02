import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { http } from "@/api/client"
import type { components } from "@/api/schema"
import { isNotFound } from "@/features/grandma-detail/api"
import { toSubscriptionPlanView } from "@/features/subscriptions/mappers"

type Schemas = components["schemas"]
type SubscriptionCheckout = {
  subscription: Schemas["Subscription"]
  transaction?: Schemas["PaymentTransaction"]
}

const subscriptionCheckoutKey = (subscriptionId: string) => ["subscription-checkout", subscriptionId] as const
export const subscriptionPaymentKey = (subscriptionId: string) => ["subscription-payment", subscriptionId] as const

export function useSubscriptionPlans() {
  return useQuery({
    queryKey: ["subscription-plans"],
    queryFn: async () => {
      const { data } = await http.get<Schemas["SubscriptionPlanPage"]>("/subscription-plans")
      return data.data.map(toSubscriptionPlanView)
    },
  })
}

export function useSubscriptionPlan(planId: string) {
  return useQuery({
    queryKey: ["subscription-plan", planId],
    enabled: Boolean(planId),
    queryFn: async () => {
      const { data } = await http.get<Schemas["SubscriptionPlan"]>("/subscription-plans/" + encodeURIComponent(planId))
      return toSubscriptionPlanView(data)
    },
    retry: (count, error) => !isNotFound(error) && count < 2,
  })
}

export function usePaymentMethods() {
  return useQuery({
    queryKey: ["payment-methods"],
    queryFn: async () => {
      const { data } = await http.get<Schemas["PaymentMethod"][]>("/payment-methods")
      return data.filter((method) => method.type === "electronic" && method.is_active)
    },
  })
}

export function useCreateSubscription() {
  const queryClient = useQueryClient()
  return useMutation({
    retry: false,
    mutationFn: async (request: Schemas["CreateSubscriptionRequest"]) => {
      const { data } = await http.post<Schemas["Subscription"]>("/subscriptions", request)
      return data
    },
    onSuccess: (subscription) => {
      if (subscription.status === "pending_payment") {
        queryClient.setQueryData<SubscriptionCheckout>(subscriptionCheckoutKey(subscription.id), { subscription })
      }
    },
  })
}

export function usePendingSubscription(subscriptionId: string) {
  return useQuery<SubscriptionCheckout>({
    queryKey: subscriptionCheckoutKey(subscriptionId),
    queryFn: skipToken,
  })
}

export function useInitiatePayment(subscriptionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: subscriptionPaymentKey(subscriptionId),
    retry: false,
    mutationFn: async (request: Schemas["CreatePaymentRequest"]) => {
      const { data } = await http.post<Schemas["PaymentInitiation"]>("/payments", request)
      return data
    },
    onSuccess: ({ transaction }) => {
      queryClient.setQueryData<SubscriptionCheckout>(subscriptionCheckoutKey(subscriptionId), (checkout) =>
        checkout && { ...checkout, transaction },
      )
    },
  })
}

export function getSubscriptionErrorMessage(error: unknown) {
  const response = isAxiosError<Schemas["ErrorResponse"]>(error) ? error.response : undefined
  const message = response?.data?.error?.message
  if (message && /\p{Script=Arabic}/u.test(message)) return message

  switch (response?.status) {
    case 401: return "سجّل الدخول للمتابعة."
    case 404: return "تعذّر العثور على الاشتراك أو الخطة."
    case 409: return "لا يمكن متابعة العملية في الحالة الحالية للاشتراك."
    case 422: return "تحقّق من البيانات وحاول مرة ثانية."
    default: return "حدث خطأ. جرّب مرة ثانية."
  }
}
