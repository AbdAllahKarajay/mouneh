/**
 * @source customersPreviewTransport
 * @feature preview (TEMPORARY)
 * @purpose Serves the preview customers (the same people as the preview orders), their addresses,
 *          orders and two subscriptions through the raw customers transport (Swagger shapes).
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Read only. Search (`q` on name / phone) and paging are applied here like the Backend.
 * @used-by features/customers/api/customers.api.ts (only when PREVIEW_DATA_ENABLED)
 */
import type { CustomersTransport } from "@/features/customers/api/customers.api"
import { PREVIEW_CUSTOMERS, PREVIEW_GRANDMAS, PREVIEW_ORDERS, PREVIEW_ZONES } from "@/preview/data/orders.data"
import { matchesText, paginate, previewDelay } from "@/preview/preview-helpers"
import { ApiError } from "@/shared/lib/api/api-error"
import type { ApiSchema } from "@/shared/types/api"

type AdminSubscription = ApiSchema<"AdminSubscription">

const STAMP = "2026-09-01T10:00:00+03:00"

const ADDRESSES: Record<string, ApiSchema<"AdminAddress">[]> = {
  "201": [
    {
      id: "301",
      delivery_zone_id: PREVIEW_ZONES.west.id,
      delivery_zone: PREVIEW_ZONES.west,
      city: "عمّان",
      street: "خلدا، شارع وصفي التل، بناية 14",
      access_details: "الطابق الثالث",
      phone: "+962790101010",
      is_default: true,
      created_at: STAMP,
      updated_at: STAMP,
    },
  ],
  "202": [
    {
      id: "302",
      delivery_zone_id: PREVIEW_ZONES.east.id,
      delivery_zone: PREVIEW_ZONES.east,
      city: "عمّان",
      street: "جبل الحسين، شارع خالد بن الوليد",
      phone: "+962795252525",
      is_default: true,
      created_at: STAMP,
      updated_at: STAMP,
    },
  ],
}

function subscription(
  id: string,
  customerId: string,
  grandma: (typeof PREVIEW_GRANDMAS)[number],
  name: string,
  status: AdminSubscription["status"],
  start: string,
  end: string,
  price: number
): AdminSubscription {
  const zone = PREVIEW_ZONES.west
  return {
    id,
    customer_id: customerId,
    status,
    start_date: start,
    end_date: end,
    subtotal: price - 2,
    fee_amount: 2,
    total_price: price,
    address: {
      id: `a-${id}`,
      delivery_zone_id: zone.id,
      city: "عمّان",
      street: "—",
      phone: "",
      is_default: false,
      created_at: STAMP,
      updated_at: STAMP,
    },
    plan: {
      id: `p-${id}`,
      grandma: { id: grandma.id, name: grandma.name },
      plan_type: "weekly",
      name,
    } as AdminSubscription["plan"], // Partial plan: only the fields the customer profile reads.
    created_at: STAMP,
    updated_at: STAMP,
  }
}

const SUBSCRIPTIONS: AdminSubscription[] = [
  subscription("601", "201", PREVIEW_GRANDMAS[0], "سلة الأسبوع — أم محمد", "active", "2026-11-01", "2026-11-29", 60),
  subscription("602", "202", PREVIEW_GRANDMAS[1], "مونة الشتاء الموسمية", "completed", "2026-06-01", "2026-09-01", 90),
]

export const customersPreviewTransport: CustomersTransport = {
  list: (query, signal) => {
    const rows = PREVIEW_CUSTOMERS.filter((c) => matchesText([`${c.first_name} ${c.last_name}`, c.phone], query.q))
    return previewDelay(paginate(rows, query.page, query.limit), signal)
  },
  details: (customerId, signal) => {
    const customer = PREVIEW_CUSTOMERS.find((c) => c.id === customerId)
    if (!customer) return Promise.reject(new ApiError("not_found"))
    return previewDelay({ ...customer, addresses: ADDRESSES[customerId] ?? [] }, signal)
  },
  orders: (customerId, paging, signal) => {
    const rows = PREVIEW_ORDERS.filter((o) => o.customer?.id === customerId).sort((a, b) =>
      a.created_at < b.created_at ? 1 : -1
    )
    return previewDelay(paginate(rows, paging.page, paging.limit), signal)
  },
  subscriptions: (customerId, paging, signal) =>
    previewDelay(paginate(SUBSCRIPTIONS.filter((s) => s.customer_id === customerId), paging.page, paging.limit), signal),
}
