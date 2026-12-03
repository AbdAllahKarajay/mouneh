import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "@/shared/auth/auth-store"
import { QUERY_POLICY, queryKeys, toApiError } from "@/shared/api"
import { getPayment } from "./api"

export function usePaymentStatus(paymentId?: string, pending = false) {
  const userId = useAuthStore((state) => state.user?.id)
  return useQuery({
    ...QUERY_POLICY.live,
    queryKey: queryKeys.payment(paymentId ?? null, userId),
    enabled: Boolean(paymentId) && pending,
    queryFn: ({ signal }) => getPayment(paymentId ?? "", signal),
    refetchInterval: ({ state }) => {
      if (state.data && state.data.status !== "pending") return false
      const status = state.error ? toApiError(state.error).status : 0
      return status === 0 || status === 429 || status >= 500 ? 5_000 : false
    },
  })
}
