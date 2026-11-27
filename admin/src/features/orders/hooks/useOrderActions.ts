/**
 * @hook useOrderActions
 * @feature orders
 * @purpose Admin order mutations (approve, reject, advance status, ship, cancel) for one order.
 * @data Calls ordersApi; after each success calls `onChanged` so the page reloads the order
 *       from the Backend (no local status change, no optimistic update).
 * @rules Errors are thrown as ApiError to the caller (ConfirmDialog / ShipOrderDialog show them).
 * @uses ordersApi
 * @used-by OrderActionsBar
 */
import { useMemo } from "react"

import { ordersApi } from "@/features/orders/api/orders.api"
import type { ShipOrderRequest } from "@/features/orders/types/order-api.types"
import type { OrderStatus } from "@/features/orders/types/order.types"

export function useOrderActions(orderId: string, onChanged: () => void) {
  return useMemo(
    () => ({
      async approve() {
        await ordersApi.approve(orderId)
        onChanged()
      },
      async reject(reason: string) {
        await ordersApi.reject(orderId, { reason })
        onChanged()
      },
      async advance(status: OrderStatus) {
        await ordersApi.updateStatus(orderId, { status })
        onChanged()
      },
      async ship(body: ShipOrderRequest) {
        await ordersApi.ship(orderId, body)
        onChanged()
      },
      async cancel(reason?: string) {
        await ordersApi.cancel(orderId, reason ? { reason } : {})
        onChanged()
      },
    }),
    [orderId, onChanged]
  )
}
