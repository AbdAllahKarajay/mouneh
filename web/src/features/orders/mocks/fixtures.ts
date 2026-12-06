import { MOCK_PRODUCTS } from "@/mocks/data/products"
import { mockAddresses } from "@/shared/address/mock-data"
import { addDays, today } from "@/shared/lib/format"
import type { Order, OrderStatus, PaymentMethod } from "@/shared/types/api"

const FLOW: OrderStatus[] = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"]
const CASH: PaymentMethod = { id: "cash", name: "الدفع عند الاستلام", type: "cash_on_delivery", is_active: true }
const CARD: PaymentMethod = { id: "electronic", name: "دفع إلكتروني", type: "electronic", is_active: true }
const PERIOD = { id: "1", name: null, start_time: "09:00", end_time: "13:00" }
const zone = { id: "1", name: "المزة", fee: 15000, is_active: true, city_id: "1" }

const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString()

function timeline(status: OrderStatus): Order["timeline"] {
  const reached: OrderStatus[] = status === "cancelled" ? ["pending", "cancelled"] : FLOW.slice(0, FLOW.indexOf(status) + 1)
  return reached.map((s, i) => ({ id: `${s}-${i}`, status: s, changed_at: at((reached.length - i) * 7) }))
}

type Seed = Partial<Order> & { id: string; status: OrderStatus; products: string[] }

function make({ id, status, products, ...rest }: Seed): Order {
  const items = products.map((productId, i) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === productId)!
    return {
      id: `${id}-${i}`,
      product_id: productId,
      product_name: product.name,
      quantity: 1,
      unit_price: product.price,
      review: null,
      can_review: status === "delivered",
    }
  })
  const subtotal = items.reduce((sum, i) => sum + i.unit_price, 0)
  const fee = rest.order_type === "shipping" ? 150000 : 15000
  return {
    id,
    order_type: "regular",
    is_scheduled: false,
    is_gift: false,
    status,
    payment_status: "unpaid",
    payment_method: CASH,
    total_amount: subtotal + fee,
    subtotal,
    fee_amount: fee,
    grandma: MOCK_PRODUCTS.find((p) => p.id === products[0])!.grandma,
    delivery_date: addDays(today(), 3),
    delivery_period: PERIOD,
    address: { ...mockAddresses[0], delivery_zone: zone },
    items,
    can_cancel: status === "pending",
    timeline: timeline(status),
    refunds: [],
    payment_transactions: [],
    review_deadline: status === "delivered" ? new Date(Date.now() + 7 * 86_400_000).toISOString() : null,
    created_at: at(50),
    updated_at: at(1),
    ...rest,
  }
}

const jars = ["3", "4", "6"]

export const mockOrders: Order[] = [
  make({ id: "10250", status: "pending", products: jars }),
  make({
    id: "10249",
    status: "ready",
    products: jars,
    is_gift: true,
    address: null,
    payment_method: CARD,
    payment_status: "paid",
    gift: {
      recipient_name: "نور أحمد",
      recipient_phone: "+963944000111",
      recipient_delivery_zone: zone,
      recipient_address: "شارع الفرات، بناء 12",
      wrapping_type: "كرافت وشريط",
      card_message: "كل عام وأنتِ بخير، بكل الحب.",
      sender_name: "سارة",
      hide_sender: false,
    },
  }),
  make({
    id: "10248",
    status: "pending",
    products: ["1"],
    order_type: "event",
    address: null,
    payment_method: CARD,
    payment_status: "paid",
    delivery_date: addDays(today(), 12),
    event: {
      event_type: "graduation",
      event_date: addDays(today(), 12),
      event_time: "17:00",
      guests_count: 30,
      delivery_zone: zone,
      event_address: "صالة الياسمين",
      contact_phone: "+963944000111",
      special_notes: "تجهيز صواني الضيافة قبل بدء الحفل",
    },
  }),
  make({
    id: "10247",
    status: "out_for_delivery",
    products: jars,
    order_type: "shipping",
    address: null,
    payment_method: CARD,
    payment_status: "paid",
    delivery_date: addDays(today(), 4),
    delivery_period: null,
    shipping: {
      shipping_country: { id: "1", name: "ألمانيا", fee: 150000, is_active: true },
      shipping_city_id: null,
      recipient_city: "برلين",
      recipient_name: "سارة محمد",
      recipient_phone: "+4917612345678",
      recipient_address: "شارع ألكسندر، بناء 12",
      preferred_send_date: addDays(today(), 4),
      shipping_notes: null,
      shipping_company_name: "DHL",
      tracking_number: "DH123456789DE",
    },
  }),
  make({ id: "10246", status: "confirmed", products: ["1"], is_scheduled: true, prepare_start_date: today() }),
  make({ id: "10245", status: "preparing", products: jars }),
  make({ id: "10230", status: "delivered", products: jars, payment_status: "paid" }),
  make({
    id: "10198",
    status: "cancelled",
    products: jars,
    payment_method: CARD,
    payment_status: "refunded",
    cancel_reason: "تم إلغاء الطلب بناءً على طلبك",
    refunds: [{ id: "r1", amount: 725000, reason: null, recorded_at: at(2) }],
  }),
]
