/**
 * @hook useOrderActions
 * @feature orders
 * @purpose Admin order mutations for one order: approve, reject, advance status, cancel,
 *          shipment, mark cash paid, delivery note, refund.
 * @data ordersApi. The order returned by the Backend replaces the cached details at once.
 * @rules - Invalidates only this order's details, the orders lists (table + customer profile) and
 *          the home summary.
 *        - No optimistic update. A 409 reloads the order, since its state changed elsewhere.
 *        - Errors are thrown as ApiError to the caller (ConfirmDialog / FormDialog show them).
 * @uses useAppMutation, queryKeys
 * @used-by OrderActionsBar
 */
import { useQueryClient } from "@tanstack/react-query"

import { ordersApi } from "@/features/orders/api/orders.api"
import type { AdvanceStatus, RefundRequest, ShipmentRequest } from "@/features/orders/types/order-api.types"
import type { OrderDetails } from "@/features/orders/types/order.types"
import { useAppMutation } from "@/shared/hooks/useAppMutation"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { sharedLabels } from "@/shared/labels"

type OrderAction = () => Promise<OrderDetails>

export function useOrderActions(orderId: string) {
  const client = useQueryClient()
  const invalidates = () => [queryKeys.orders.detail(orderId), queryKeys.orders.lists(), queryKeys.dashboard()]

  const { run } = useAppMutation<OrderAction, OrderDetails>({
    mutationFn: (action) => action(),
    invalidates,
    successMessage: sharedLabels.toasts.orderUpdated,
    onSuccess: (order) => client.setQueryData(queryKeys.orders.detail(orderId), order),
  })
  const refund = useAppMutation<RefundRequest, void>({
    mutationFn: (body) => ordersApi.refund(orderId, body),
    invalidates,
    successMessage: sharedLabels.toasts.refundRecorded,
  })
  const perform = async (action: OrderAction) => {
    await run(action)
  }

  return {
    approve: () => perform(() => ordersApi.approve(orderId)),
    reject: (reason: string) => perform(() => ordersApi.reject(orderId, { reason })),
    advance: (status: AdvanceStatus) => perform(() => ordersApi.updateStatus(orderId, { status })),
    cancel: (reason: string) => perform(() => ordersApi.cancel(orderId, { reason })),
    shipment: (body: ShipmentRequest) => perform(() => ordersApi.shipment(orderId, body)),
    markPaid: () => perform(() => ordersApi.update(orderId, { payment_status: "paid" })),
    deliveryNote: (note: string | null) => perform(() => ordersApi.update(orderId, { delivery_responsible_note: note })),
    refund: (body: RefundRequest) => refund.run(body),
  }
}
