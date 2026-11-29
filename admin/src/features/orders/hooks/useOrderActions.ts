/**
 * @hook useOrderActions
 * @feature orders
 * @purpose Admin order mutations for one order: approve, reject, advance status, cancel,
 *          shipment, mark cash paid, delivery note, refund.
 * @data Calls ordersApi; after each success calls `onChanged` so the page reloads the order
 *       from the Backend (no local status change, no optimistic update).
 * @rules Errors are thrown as ApiError to the caller (ConfirmDialog / FormDialog show them).
 * @uses ordersApi
 * @used-by OrderActionsBar
 */
import { useMemo } from "react"

import { ordersApi } from "@/features/orders/api/orders.api"
import type { AdvanceStatus, RefundRequest, ShipmentRequest } from "@/features/orders/types/order-api.types"

export function useOrderActions(orderId: string, onChanged: () => void) {
  return useMemo(() => {
    const run = async (action: Promise<unknown>) => {
      await action
      onChanged()
    }
    return {
      approve: () => run(ordersApi.approve(orderId)),
      reject: (reason: string) => run(ordersApi.reject(orderId, { reason })),
      advance: (status: AdvanceStatus) => run(ordersApi.updateStatus(orderId, { status })),
      cancel: (reason: string) => run(ordersApi.cancel(orderId, { reason })),
      shipment: (body: ShipmentRequest) => run(ordersApi.shipment(orderId, body)),
      markPaid: () => run(ordersApi.update(orderId, { payment_status: "paid" })),
      deliveryNote: (note: string | null) => run(ordersApi.update(orderId, { delivery_responsible_note: note })),
      refund: (body: RefundRequest) => run(ordersApi.refund(orderId, body)),
    }
  }, [orderId, onChanged])
}
