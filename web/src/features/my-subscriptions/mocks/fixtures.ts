import { MOCK_PRODUCTS } from "@/mocks/data/products"
import { mockAddresses } from "@/shared/address/mock-data"
import { addDays, today } from "@/shared/lib/format"
import type { Subscription, SubscriptionDeliveryStatus, SubscriptionStatus } from "@/shared/types/api"

const box = {
  ...MOCK_PRODUCTS.find((p) => p.is_box)!,
  box: {
    items: [
      { id: "i1", item_name: "مكدوس بلدي", quantity: 1 },
      { id: "i2", item_name: "مربى مشمش", quantity: 2 },
      { id: "i3", item_name: "زيتون أسود", quantity: 1 },
    ],
  },
}

type Seed = { id: string; type: "weekly" | "seasonal"; name: string; image: string; status: SubscriptionStatus; start: string; done: number; total: number }

function make({ id, type, name, image, status, start, done, total }: Seed): Subscription {
  const step = type === "weekly" ? 7 : 91
  const statusOf = (i: number): SubscriptionDeliveryStatus =>
    i < done ? "delivered" : status === "cancelled" ? "cancelled" : i === done && status === "active" && type === "weekly" ? "preparing" : "scheduled"
  const created = `${start}T09:00:00Z`
  return {
    id,
    plan: {
      id: type === "weekly" ? "1" : "2",
      grandma: { id: "1", name: "أم أحمد" },
      box,
      plan_type: type,
      name,
      image_url: image,
      price: 450000,
      duration_days: step * total,
      deliveries_count: total,
      availability_status: "active",
    },
    customer_id: "2",
    address: { ...mockAddresses[0], delivery_zone: { id: "1", name: "المزة", fee: 15000, is_active: true, city_id: "1" } },
    status,
    start_date: start,
    end_date: addDays(start, step * (total - 1)),
    payment_method: { id: "1", name: "الدفع الإلكتروني", type: "electronic", is_active: true },
    payment_deadline: status === "pending_payment" ? new Date(Date.now() + 86_400_000).toISOString() : null,
    subtotal: 450000,
    fee_amount: 15000 * total,
    total_price: 450000 + 15000 * total,
    created_at: created,
    updated_at: created,
    deliveries_done: done,
    deliveries_remaining: total - done,
    deliveries:
      status === "pending_payment"
        ? []
        : Array.from({ length: total }, (_, i) => ({
            id: `${id}-${i}`,
            subscription_id: id,
            delivery_date: addDays(start, step * i),
            status: statusOf(i),
          })),
    cancellation_requests:
      status === "cancelled"
        ? [{ id: `c-${id}`, subscription_id: id, requested_at: created, reason: "سفر", status: "approved" }]
        : [],
    refunds: [],
    payment_transactions: [],
  }
}

const weekly = "/images/gift-basket-pickles.webp"
const seasonal = "/images/gift-basket-pickles.webp"
export const mockSubscriptions: Subscription[] = [
  make({ id: "7", type: "weekly", name: "صندوق مونة الأسبوعي", image: weekly, status: "active", start: addDays(today(), -6), done: 1, total: 4 }),
  make({ id: "8", type: "seasonal", name: "صندوق مونة الموسم", image: seasonal, status: "active", start: addDays(today(), -250), done: 3, total: 4 }),
  make({ id: "9", type: "seasonal", name: "صندوق خيرات الشام", image: seasonal, status: "pending_payment", start: addDays(today(), 5), done: 0, total: 4 }),
  make({ id: "6", type: "weekly", name: "صندوق مونة الأسبوعي", image: weekly, status: "completed", start: addDays(today(), -90), done: 4, total: 4 }),
  make({ id: "5", type: "seasonal", name: "صندوق مونة الموسم", image: seasonal, status: "cancelled", start: addDays(today(), -300), done: 3, total: 4 }),
]
