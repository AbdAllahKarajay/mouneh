/**
 * @types customer
 * @feature customers
 * @purpose Raw Swagger shapes (API layer only) and the models the customers UI works with.
 * @rules - Only fields that exist in the Swagger. The customer list has no orders / subscriptions
 *          counts (not returned by GET /admin/customers — IMPLEMENTATION_PLAN §12 Q8).
 *        - Orders and subscriptions of a customer come from their own endpoints
 *          (GET /admin/orders?customer_id=, GET /admin/subscriptions?customer_id=).
 * @spec concept.md §21 · swagger User, CustomerDetail, AdminAddress, AdminOrderSummary, AdminSubscription
 * @used-by customers.api.ts, customers pages and components, customers preview source
 */
import type { ApiQuery, ApiSchema } from "@/shared/types/api"
import type { ID, ISODate, ISODateTime, MoneyAmount } from "@/shared/types/common"
import type { OrderStatus, OrderType, PaymentStatus } from "@/shared/order-display/order-enums"

// ── Raw (API layer only) ───────────────────────────────────────────────────
export type RawUserPage = ApiSchema<"UserPage">
export type RawCustomerDetail = ApiSchema<"CustomerDetail">
export type RawOrderSummaryPage = ApiSchema<"AdminOrderSummaryPage">
export type RawSubscriptionPage = ApiSchema<"AdminSubscriptionPage">

export type CustomersQuery = NonNullable<ApiQuery<"adminListCustomers">> & { page: number; limit: number }

// ── Models ─────────────────────────────────────────────────────────────────
export type AccountStatus = ApiSchema<"UserStatus">
export type SubscriptionStatus = ApiSchema<"SubscriptionStatus">

export type CustomerListItem = {
  id: ID
  name: string
  phone: string
  status: AccountStatus
  created_at: ISODateTime
}

export type CustomerAddress = {
  id: ID
  zone_name: string | null
  city: string
  street: string
  access_details: string | null
  phone: string
  is_default: boolean
}

export type CustomerProfile = CustomerListItem & {
  addresses: CustomerAddress[]
}

export type CustomerOrder = {
  id: ID
  order_type: OrderType
  is_scheduled: boolean
  is_gift: boolean
  status: OrderStatus
  payment_status: PaymentStatus
  total_amount: MoneyAmount
  grandma_name: string
  created_at: ISODateTime
}

export type CustomerSubscription = {
  id: ID
  plan_name: string
  grandma_name: string
  status: SubscriptionStatus
  start_date: ISODate
  end_date: ISODate | null
  total_price: MoneyAmount
}
