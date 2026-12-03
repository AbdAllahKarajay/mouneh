import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "@/shared/auth/auth-store"
import { QUERY_POLICY, queryKeys } from "@/shared/api"
import { getPayment } from "./api"

export function usePaymentStatus(paymentId?: string, pending = false) {
  const userId = useAuthStore((state) => state.user?.id)
  return useQuery({
    ...QUERY_POLICY.live,
    queryKey: queryKeys.payment(paymentId ?? null, userId),
    enabled: Boolean(paymentId) && pending,
    queryFn: ({ signal }) => getPayment(paymentId ?? "", signal),
    refetchInterval: (query) => query.state.data && query.state.data.status !== "pending" ? false : 5_000,
  })
}
