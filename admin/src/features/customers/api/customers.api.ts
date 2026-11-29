/**
 * @service customersApi
 * @feature customers
 * @purpose Customers requests: list (search + paging), profile with addresses, and the
 *          customer's orders and subscriptions (paged).
 * @data Swagger GET /admin/customers, /admin/customers/{id}, /admin/orders?customer_id=,
 *       /admin/subscriptions?customer_id=, mapped to the customers models.
 * @rules - No UI logic; components never see raw responses.
 *        - Orders / subscriptions are read here directly (no import from the orders feature or
 *          Part A). They need orders.view / subscriptions.view on the Backend (§12 Q8).
 * @uses apiRequest
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the raw transport comes from src/preview/ (same Swagger shapes).
 * @used-by useCustomers, useCustomerProfile, useCustomerOrders, useCustomerSubscriptions
 */
import type {
  CustomerListItem,
  CustomerOrder,
  CustomerProfile,
  CustomerSubscription,
  CustomersQuery,
  RawCustomerDetail,
  RawOrderSummaryPage,
  RawSubscriptionPage,
  RawUserPage,
} from "@/features/customers/types/customer.types"
import { customersPreviewTransport } from "@/preview/sources/customers.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ApiSchema } from "@/shared/types/api"
import type { PaginatedResponse, PaginationParams } from "@/shared/types/pagination"

const id = (value: string) => encodeURIComponent(value)

const CUSTOMERS_ENDPOINTS = {
  list: "/admin/customers",
  details: (customerId: string) => `/admin/customers/${id(customerId)}`,
  orders: "/admin/orders",
  subscriptions: "/admin/subscriptions",
} as const

const customersHttpTransport = {
  list: (query: CustomersQuery, signal?: AbortSignal) =>
    apiRequest<RawUserPage>({ method: "GET", url: CUSTOMERS_ENDPOINTS.list, params: query, signal }),
  details: (customerId: string, signal?: AbortSignal) =>
    apiRequest<RawCustomerDetail>({ method: "GET", url: CUSTOMERS_ENDPOINTS.details(customerId), signal }),
  orders: (customerId: string, paging: PaginationParams, signal?: AbortSignal) =>
    apiRequest<RawOrderSummaryPage>({
      method: "GET",
      url: CUSTOMERS_ENDPOINTS.orders,
      params: { customer_id: customerId, ...paging },
      signal,
    }),
  subscriptions: (customerId: string, paging: PaginationParams, signal?: AbortSignal) =>
    apiRequest<RawSubscriptionPage>({
      method: "GET",
      url: CUSTOMERS_ENDPOINTS.subscriptions,
      params: { customer_id: customerId, ...paging },
      signal,
    }),
}

export type CustomersTransport = typeof customersHttpTransport

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
const transport: CustomersTransport = PREVIEW_DATA_ENABLED ? customersPreviewTransport : customersHttpTransport

function toListItem(user: ApiSchema<"User">): CustomerListItem {
  return {
    id: user.id,
    name: `${user.first_name} ${user.last_name}`.trim(),
    phone: user.phone,
    status: user.status,
    created_at: user.created_at,
  }
}

export const customersApi = {
  async list(query: CustomersQuery, signal?: AbortSignal): Promise<PaginatedResponse<CustomerListItem>> {
    const page = await transport.list(query, signal)
    return { data: page.data.map(toListItem), meta: page.meta }
  },

  async profile(customerId: string, signal?: AbortSignal): Promise<CustomerProfile> {
    const raw = await transport.details(customerId, signal)
    return {
      ...toListItem(raw),
      addresses: raw.addresses.map((address) => ({
        id: address.id,
        zone_name: address.delivery_zone?.name ?? null,
        city: address.city,
        street: address.street,
        access_details: address.access_details ?? null,
        phone: address.phone,
        is_default: address.is_default,
      })),
    }
  },

  async orders(customerId: string, paging: PaginationParams, signal?: AbortSignal): Promise<PaginatedResponse<CustomerOrder>> {
    const page = await transport.orders(customerId, paging, signal)
    return {
      data: page.data.map((order) => ({
        id: order.id,
        order_type: order.order_type,
        is_scheduled: order.is_scheduled,
        is_gift: order.is_gift,
        status: order.status,
        payment_status: order.payment_status,
        total_amount: order.total_amount,
        grandma_name: order.grandma.name,
        created_at: order.created_at,
      })),
      meta: page.meta,
    }
  },

  async subscriptions(
    customerId: string,
    paging: PaginationParams,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<CustomerSubscription>> {
    const page = await transport.subscriptions(customerId, paging, signal)
    return {
      data: page.data.map((subscription) => ({
        id: subscription.id,
        plan_name: subscription.plan?.name ?? "",
        grandma_name: subscription.plan?.grandma.name ?? "",
        status: subscription.status,
        start_date: subscription.start_date,
        end_date: subscription.end_date ?? null,
        total_price: subscription.total_price,
      })),
      meta: page.meta,
    }
  },
}
