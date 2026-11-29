/**
 * @data PREVIEW_ORDERS, PREVIEW_GRANDMAS, PREVIEW_CUSTOMERS
 * @feature preview (TEMPORARY)
 * @purpose Seven internally consistent orders in the raw Swagger shape (AdminOrder) covering
 *          regular / scheduled / gift / event / shipping and the order + payment statuses.
 * @rules - TODO: Replace with real API integration (delete with src/preview/).
 *        - Typed with the generated Swagger types, so the mapping layer is exercised as with
 *          the Backend. Reference "today" for the preview is 2026-11-29.
 * @used-by orders.preview.ts, dashboard.preview.ts, customers.preview.ts
 */
import type { ApiSchema } from "@/shared/types/api"

type RawOrder = ApiSchema<"AdminOrder">
type User = ApiSchema<"User">

export const PREVIEW_GRANDMAS = [
  { id: "11", name: "أم محمد", admin_phone: "+962791112233", order_hours_from: "09:00", order_hours_to: "17:00" },
  { id: "12", name: "الحاجة فاطمة", admin_phone: "+962782223344", order_hours_from: "10:00", order_hours_to: "18:00" },
  { id: "13", name: "تيتا سميرة", admin_phone: "+962773334455", order_hours_from: "08:00", order_hours_to: "14:00" },
] as const

const [ummMohammad, fatima, samira] = PREVIEW_GRANDMAS

function customer(id: string, first_name: string, last_name: string, phone: string): User {
  return {
    id,
    role: "customer",
    first_name,
    last_name,
    phone,
    status: "active",
    created_at: "2026-09-01T10:00:00+03:00",
    updated_at: "2026-09-01T10:00:00+03:00",
  }
}

const sara = customer("201", "سارة", "أحمد", "+962790101010")
const khaled = customer("202", "خالد", "يوسف", "+962795252525")
const lina = customer("203", "لينا", "حداد", "+962796363636")
const rami = customer("204", "رامي", "سلامة", "+962797474747")

/** Customers referenced by the orders (also used by the customers preview). */
export const PREVIEW_CUSTOMERS = [sara, khaled, lina, rami]

export const PREVIEW_ZONES = {
  west: { id: "1", name: "عمّان الغربية", fee: 2, is_active: true },
  east: { id: "2", name: "عمّان الشرقية", fee: 2.5, is_active: true },
}
const cash = { id: "1", name: "نقدي عند التسليم", type: "cash_on_delivery", is_active: true } as const
const card = { id: "2", name: "بطاقة إلكترونية", type: "electronic", is_active: true } as const
const evening = { id: "2", name: "مسائية", start_time: "16:00", end_time: "20:00" }
const morning = { id: "1", name: "صباحية", start_time: "10:00", end_time: "13:00" }

function contact(g: (typeof PREVIEW_GRANDMAS)[number]) {
  return { admin_phone: g.admin_phone, order_hours_from: g.order_hours_from, order_hours_to: g.order_hours_to }
}

function address(id: string, zone: typeof PREVIEW_ZONES.west, street: string, phone: string) {
  return {
    id,
    delivery_zone_id: zone.id,
    delivery_zone: zone,
    city: "عمّان",
    street,
    access_details: null,
    phone,
    is_default: true,
    created_at: "2026-09-01T10:00:00+03:00",
    updated_at: "2026-09-01T10:00:00+03:00",
  }
}

function paidTx(id: string, orderId: string, amount: number, at: string) {
  return {
    id,
    order_id: orderId,
    payment_method_id: card.id,
    gateway_reference: `GW-${id}`,
    amount,
    status: "succeeded" as const,
    created_at: at,
    updated_at: at,
  }
}

export const PREVIEW_ORDERS: RawOrder[] = [
  {
    // Regular order waiting for review, cash on delivery, due today.
    id: "1041",
    order_type: "regular",
    is_scheduled: false,
    is_gift: false,
    status: "pending",
    payment_status: "unpaid",
    subtotal: 18,
    fee_amount: 2,
    total_amount: 20,
    grandma: { id: ummMohammad.id, name: ummMohammad.name },
    customer: sara,
    delivery_date: "2026-11-29",
    delivery_period: evening,
    payment_method: cash,
    address: address("301", PREVIEW_ZONES.west, "خلدا، شارع وصفي التل، بناية 14", sara.phone),
    items: [
      { id: "1", product_id: "51", product_name: "ورق عنب بزيت الزيتون (1 كغ)", quantity: 2, unit_price: 7 },
      { id: "2", product_id: "52", product_name: "مكدوس باذنجان (برطمان)", quantity: 1, unit_price: 4 },
    ],
    customer_notes: "بدون ثوم لو سمحتِ.",
    can_cancel: true,
    timeline: [{ id: "1", status: "pending", changed_at: "2026-11-29T08:40:00+03:00", changed_by: null }],
    payment_transactions: [],
    refunds: [],
    grandma_contact: contact(ummMohammad),
    created_at: "2026-11-29T08:40:00+03:00",
    updated_at: "2026-11-29T08:40:00+03:00",
  },
  {
    // Scheduled gift: confirmed and paid online, preparation starts 2 Dec.
    id: "1038",
    order_type: "regular",
    is_scheduled: true,
    is_gift: true,
    status: "confirmed",
    payment_status: "paid",
    subtotal: 30,
    fee_amount: 2.5,
    total_amount: 32.5,
    grandma: { id: fatima.id, name: fatima.name },
    customer: khaled,
    delivery_date: "2026-12-05",
    delivery_period: morning,
    prepare_start_date: "2026-12-02",
    payment_method: card,
    address: address("302", PREVIEW_ZONES.east, "جبل الحسين، شارع خالد بن الوليد", khaled.phone),
    items: [
      { id: "3", product_id: "61", product_name: "معمول بالتمر (علبة 1 كغ)", quantity: 1, unit_price: 18 },
      { id: "4", product_id: "62", product_name: "صندوق مونة الشتاء", quantity: 1, unit_price: 12 },
    ],
    gift: {
      recipient_name: "منى يوسف",
      recipient_phone: "+962799898989",
      recipient_delivery_zone: PREVIEW_ZONES.east,
      recipient_address: "الشميساني، عمارة 7، الطابق الثاني",
      wrapping_type: "صندوق قماشي",
      card_message: "كل عام وأنتِ بخير يا أمي",
      sender_name: "خالد",
      hide_sender: false,
    },
    can_cancel: true,
    timeline: [
      { id: "2", status: "pending", changed_at: "2026-11-27T19:15:00+03:00", changed_by: null },
      { id: "3", status: "confirmed", changed_at: "2026-11-27T20:02:00+03:00", changed_by: "2" },
    ],
    payment_transactions: [paidTx("801", "1038", 32.5, "2026-11-27T19:16:00+03:00")],
    refunds: [],
    grandma_contact: contact(fatima),
    created_at: "2026-11-27T19:15:00+03:00",
    updated_at: "2026-11-27T20:02:00+03:00",
  },
  {
    // Shipping order paid online, waiting for admin review.
    id: "1035",
    order_type: "shipping",
    is_scheduled: false,
    is_gift: false,
    status: "pending",
    payment_status: "paid",
    subtotal: 40,
    fee_amount: 15,
    total_amount: 55,
    grandma: { id: samira.id, name: samira.name },
    customer: lina,
    delivery_date: null,
    payment_method: card,
    items: [{ id: "5", product_id: "71", product_name: "زعتر بلدي (500 غ)", quantity: 4, unit_price: 10 }],
    shipping: {
      shipping_country: { id: "3", name: "الإمارات", fee: 15, is_active: true },
      recipient_city: "دبي",
      recipient_name: "لينا حداد",
      recipient_phone: "+971501234567",
      recipient_address: "البرشاء 1، شارع 12، فيلا 5",
      preferred_send_date: "2026-12-01",
      shipping_notes: null,
      tracking_number: null,
      shipping_company_name: null,
    },
    can_cancel: true,
    timeline: [{ id: "4", status: "pending", changed_at: "2026-11-28T09:10:00+03:00", changed_by: null }],
    payment_transactions: [paidTx("802", "1035", 55, "2026-11-28T09:09:00+03:00")],
    refunds: [],
    grandma_contact: contact(samira),
    created_at: "2026-11-28T09:10:00+03:00",
    updated_at: "2026-11-28T09:10:00+03:00",
  },
  {
    // Event order in preparation.
    id: "1032",
    order_type: "event",
    is_scheduled: false,
    is_gift: false,
    status: "preparing",
    payment_status: "paid",
    subtotal: 240,
    fee_amount: 5,
    total_amount: 245,
    grandma: { id: ummMohammad.id, name: ummMohammad.name },
    customer: rami,
    delivery_date: "2026-12-03",
    payment_method: card,
    items: [
      { id: "6", product_id: "81", product_name: "منسف (صدر لعشرة أشخاص)", quantity: 4, unit_price: 55 },
      { id: "7", product_id: "82", product_name: "كنافة (صدر كبير)", quantity: 1, unit_price: 20 },
    ],
    event: {
      event_type: "engagement",
      event_date: "2026-12-03",
      event_time: "19:00",
      guests_count: 40,
      delivery_zone: PREVIEW_ZONES.west,
      event_address: "قاعة الياسمين، دابوق",
      contact_phone: rami.phone,
      special_notes: "التسليم قبل ساعة من الموعد.",
    },
    can_cancel: false,
    timeline: [
      { id: "5", status: "pending", changed_at: "2026-11-24T12:00:00+03:00", changed_by: null },
      { id: "6", status: "confirmed", changed_at: "2026-11-24T15:30:00+03:00", changed_by: "2" },
      { id: "7", status: "preparing", changed_at: "2026-11-28T07:00:00+03:00", changed_by: "2" },
    ],
    payment_transactions: [paidTx("803", "1032", 245, "2026-11-24T11:58:00+03:00")],
    refunds: [],
    grandma_contact: contact(ummMohammad),
    created_at: "2026-11-24T12:00:00+03:00",
    updated_at: "2026-11-28T07:00:00+03:00",
  },
  {
    // Shipping gift handed to the carrier.
    id: "1029",
    order_type: "shipping",
    is_scheduled: false,
    is_gift: true,
    status: "out_for_delivery",
    payment_status: "paid",
    subtotal: 25,
    fee_amount: 20,
    total_amount: 45,
    grandma: { id: fatima.id, name: fatima.name },
    customer: sara,
    delivery_date: null,
    payment_method: card,
    items: [{ id: "8", product_id: "62", product_name: "صندوق مونة الشتاء", quantity: 1, unit_price: 25 }],
    shipping: {
      shipping_country: { id: "4", name: "ألمانيا", fee: 20, is_active: true },
      recipient_city: "برلين",
      recipient_name: "ريم أحمد",
      recipient_phone: "+4915112345678",
      recipient_address: "Sonnenallee 42, 12045",
      preferred_send_date: "2026-11-25",
      shipping_notes: "قابل للكسر",
      tracking_number: "AWB 3021 7788 45",
      shipping_company_name: "أرامكس",
    },
    gift: { wrapping_type: "تغليف ورقي", card_message: "اشتقنالك", sender_name: null, hide_sender: true },
    can_cancel: false,
    timeline: [
      { id: "8", status: "pending", changed_at: "2026-11-20T10:00:00+03:00", changed_by: null },
      { id: "9", status: "confirmed", changed_at: "2026-11-20T13:00:00+03:00", changed_by: "3" },
      { id: "10", status: "preparing", changed_at: "2026-11-22T09:00:00+03:00", changed_by: "3" },
      { id: "11", status: "ready", changed_at: "2026-11-24T16:00:00+03:00", changed_by: "3" },
      { id: "12", status: "out_for_delivery", changed_at: "2026-11-26T12:10:00+03:00", changed_by: "3", note: "أرامكس" },
    ],
    payment_transactions: [paidTx("804", "1029", 45, "2026-11-20T09:58:00+03:00")],
    refunds: [],
    grandma_contact: contact(fatima),
    created_at: "2026-11-20T10:00:00+03:00",
    updated_at: "2026-11-26T12:10:00+03:00",
  },
  {
    // Delivered cash order.
    id: "1024",
    order_type: "regular",
    is_scheduled: false,
    is_gift: false,
    status: "delivered",
    payment_status: "paid",
    subtotal: 12,
    fee_amount: 2,
    total_amount: 14,
    grandma: { id: samira.id, name: samira.name },
    customer: khaled,
    delivery_date: "2026-11-22",
    delivery_period: evening,
    payment_method: cash,
    address: address("302", PREVIEW_ZONES.east, "جبل الحسين، شارع خالد بن الوليد", khaled.phone),
    items: [{ id: "9", product_id: "72", product_name: "مربى المشمش (برطمان)", quantity: 3, unit_price: 4 }],
    delivery_responsible_note: "سُلّم مع السائق أبو علي.",
    can_cancel: false,
    timeline: [
      { id: "13", status: "pending", changed_at: "2026-11-20T18:00:00+03:00", changed_by: null },
      { id: "14", status: "confirmed", changed_at: "2026-11-20T19:00:00+03:00", changed_by: "2" },
      { id: "15", status: "delivered", changed_at: "2026-11-22T18:30:00+03:00", changed_by: "2" },
    ],
    payment_transactions: [],
    refunds: [],
    grandma_contact: contact(samira),
    created_at: "2026-11-20T18:00:00+03:00",
    updated_at: "2026-11-22T18:30:00+03:00",
  },
  {
    // Rejected paid shipping order with a recorded refund.
    id: "1020",
    order_type: "shipping",
    is_scheduled: false,
    is_gift: false,
    status: "cancelled",
    payment_status: "refunded",
    subtotal: 20,
    fee_amount: 15,
    total_amount: 35,
    grandma: { id: ummMohammad.id, name: ummMohammad.name },
    customer: lina,
    delivery_date: null,
    payment_method: card,
    items: [{ id: "10", product_id: "53", product_name: "مكدوس باذنجان (برطمان)", quantity: 5, unit_price: 4 }],
    shipping: {
      shipping_country: { id: "3", name: "الإمارات", fee: 15, is_active: true },
      recipient_city: "أبوظبي",
      recipient_name: "لينا حداد",
      recipient_phone: "+971502223344",
      recipient_address: "الخالدية، برج 3",
      preferred_send_date: null,
    },
    reject_reason: "الكمية غير متوفرة لدى الجدة هذا الأسبوع.",
    can_cancel: false,
    timeline: [
      { id: "16", status: "pending", changed_at: "2026-11-18T10:00:00+03:00", changed_by: null },
      { id: "17", status: "cancelled", changed_at: "2026-11-18T14:00:00+03:00", changed_by: "2", note: "رفض" },
    ],
    payment_transactions: [paidTx("805", "1020", 35, "2026-11-18T09:58:00+03:00")],
    refunds: [{ id: "901", order_id: "1020", amount: 35, reason: "رفض الطلب", recorded_by: "2", recorded_at: "2026-11-18T15:00:00+03:00" }],
    grandma_contact: contact(ummMohammad),
    created_at: "2026-11-18T10:00:00+03:00",
    updated_at: "2026-11-18T15:00:00+03:00",
  },
]
