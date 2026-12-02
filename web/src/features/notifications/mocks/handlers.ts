/**
 * @module features/notifications/mocks/handlers
 * @purpose MSW handlers for my notifications, one per NotificationType plus enough rows for two pages (dev only).
 * @used-by src/mocks/handlers.ts
 * @spec swagger GET /me/notifications, PATCH /me/notifications/{id}
 */
import { delay, http, HttpResponse } from "msw"
import type { Notification } from "@/shared/types/api"

const API = "/api/v1"
const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString()

const notifications: Notification[] = [
  { id: "1", type: "order_status_changed", message: "جدتنا بلّشت تحضير طلبك بكل محبة.", status: "unread", order_id: "10245", created_at: at(0.5) },
  { id: "2", type: "order_status_changed", message: "سلّمنا طلبك لشركة الشحن DHL. رقم التتبع: DH123456789DE.", status: "unread", order_id: "10247", created_at: at(2) },
  { id: "3", type: "subscription_delivery_upcoming", message: "صندوقك الأسبوعي بيوصلك بعد يومين.", status: "unread", subscription_id: "7", created_at: at(26) },
  { id: "4", type: "order_rejected", message: "ألغينا طلبك: الكمية غير متوفرة. تم استرداد المبلغ.", status: "read", order_id: "10198", created_at: at(30) },
  { id: "5", type: "subscription_activated", message: "تم تفعيل اشتراكك الأسبوعي. أهلاً بك!", status: "read", subscription_id: "7", created_at: at(80) },
  { id: "6", type: "order_status_changed", message: "تم تسليم طلبك. صحتين! شاركنا رأيك بالمنتجات.", status: "read", order_id: "10230", created_at: at(100) },
  { id: "7", type: "subscription_ended", message: "انتهى اشتراكك الموسمي. منتمنى نشوفك بموسم جديد.", status: "read", subscription_id: "6", created_at: at(300) },
  ...Array.from({ length: 6 }, (_, i): Notification => ({
    id: String(8 + i),
    type: "order_status_changed",
    message: "تم تأكيد طلبك.",
    status: "read",
    order_id: "10230",
    created_at: at(320 + i * 24),
  })),
]

const unauthorized = () => HttpResponse.json({ error: { code: "UNAUTHORIZED", message: "انتهت الجلسة. سجّل الدخول مجدداً." } }, { status: 401 })
const loggedIn = (request: Request) => /^Bearer access-/.test(request.headers.get("Authorization") ?? "")

export const notificationsHandlers = [
  http.get(`${API}/me/notifications`, async ({ request }) => {
    await delay(250)
    if (!loggedIn(request)) return unauthorized()
    const sp = new URL(request.url).searchParams
    const page = Number(sp.get("page") ?? 1)
    const limit = Number(sp.get("limit") ?? 20)
    const status = sp.get("status")
    const list = notifications.filter((n) => !status || n.status === status)
    return HttpResponse.json({
      data: list.slice((page - 1) * limit, page * limit),
      meta: { page, limit, total: list.length, total_pages: Math.ceil(list.length / limit) },
    })
  }),
  http.patch<{ id: string }>(`${API}/me/notifications/:id`, async ({ request, params }) => {
    await delay(200)
    if (!loggedIn(request)) return unauthorized()
    const item = notifications.find((n) => n.id === params.id)
    if (!item) return HttpResponse.json({ error: { code: "NOT_FOUND", message: "الإشعار غير موجود." } }, { status: 404 })
    item.status = "read"
    return HttpResponse.json(item)
  }),
]
