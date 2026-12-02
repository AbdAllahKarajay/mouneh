import { useMutation, useQuery } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { http } from "@/api/client"
import type { components } from "@/api/schema"
import { isNotFound } from "@/features/grandma-detail/api"
import { toSubscriptionPlanView } from "@/features/subscriptions/mappers"

type Schemas = components["schemas"]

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
  return useMutation({
    mutationFn: async (request: Schemas["CreateSubscriptionRequest"]) => {
      const { data } = await http.post<Schemas["Subscription"]>("/subscriptions", request)
      return data
    },
  })
}

export function useInitiatePayment() {
  return useMutation({
    mutationFn: async (request: Schemas["CreatePaymentRequest"]) => {
      const { data } = await http.post<Schemas["PaymentInitiation"]>("/payments", request)
      return data
    },
  })
}

export function getSubscriptionErrorMessage(error: unknown) {
  const message = isAxiosError<Schemas["ErrorResponse"]>(error) ? error.response?.data?.error?.message : undefined
  return message && /\p{Script=Arabic}/u.test(message) ? message : "حدث خطأ. جرّب مرة ثانية."
}
