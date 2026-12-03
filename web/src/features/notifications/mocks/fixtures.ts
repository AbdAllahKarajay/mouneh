import type { Notification } from "@/shared/types/api"

const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString()

export const mockNotifications: Notification[] = [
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
