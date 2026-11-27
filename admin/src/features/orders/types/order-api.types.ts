/**
 * @types order-api
 * @feature orders
 * @purpose Request/response contracts for the orders endpoints (list, details, actions).
 * @rules PROPOSED — see docs/api-contracts/orders.md. Endpoint paths are not assumed in code
 *        until the Backend confirms them (services are built in ADM-10 / ADM-20).
 * @used-by orders API service (ADM-10+)
 */
import type {
  Order,
  OrderDetails,
  OrderStatus,
  OrderType,
  PaymentStatus,
} from "@/features/orders/types/order.types"
import type { ID, ISODate } from "@/shared/types/common"
import type { PaginatedResponse, PaginationParams, SortParams } from "@/shared/types/pagination"

export type OrdersSortField = "created_at" | "delivery_date" | "prepare_start_date"

/** Unified orders table filters (IMPLEMENTATION_PLAN §8.4). All combinable. */
export type OrdersQuery = PaginationParams &
  SortParams<OrdersSortField> & {
    /** Order number or customer search text. */
    search?: string
    /** Contract 5: /admin/orders?customer=ID */
    customer_id?: ID
    order_type?: OrderType
    status?: OrderStatus
    payment_status?: PaymentStatus
    grandma_id?: ID
    date_from?: ISODate
    date_to?: ISODate
    is_scheduled?: boolean
    is_gift?: boolean
  }

/**
 * One row of the orders list. PROVISIONAL: filtered views (plan §9) need type-specific
 * columns, so the list may include the same extras as details when present.
 * Views render "—" when an extra is missing. No duplicated order data in the UI.
 */
export type OrderListItem = Order &
  Partial<Pick<OrderDetails, "items" | "shipping" | "event" | "gift">>

export type OrdersListResponse = PaginatedResponse<OrderListItem>

export type OrderDetailsResponse = OrderDetails

/** Pending → confirmed (regular) or awaiting_payment (shipping / event): decided by the Backend. */
export type ApproveOrderRequest = Record<string, never>

/** Pending only. Reason is required (plan §8.7). */
export type RejectOrderRequest = {
  reason: string
}

/** Next allowed status; the Backend validates the transition. */
export type UpdateOrderStatusRequest = {
  status: OrderStatus
}

/** Allowed only when `can_cancel` is true. Reason requirement follows the contract. */
export type CancelOrderRequest = {
  reason?: string
}

/** Required when moving a shipping order to `shipped` (plan §10.6). */
export type ShipOrderRequest = {
  shipping_company_id: ID
  tracking_number: string
}

/** Every mutation returns the updated order so lists and details stay in sync. */
export type OrderMutationResponse = OrderDetails
