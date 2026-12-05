/**
 * @module features/notifications/labels
 * @purpose Arabic UI text of the notifications page (Figma «الإشعارات»; type titles from concept §3.9-هـ).
 */
import type { NotificationType } from "@/shared/types/api"

const types: Record<NotificationType, string> = {
  order_status_changed: "تحديث على طلبك",
  payment_requested: "طلب دفع",
  order_rejected: "تم إلغاء طلبك",
  subscription_delivery_upcoming: "تسليمة اشتراكك قريبة",
  subscription_activated: "تم تفعيل اشتراكك",
  subscription_ended: "انتهى اشتراكك",
}

export const NOTIFICATIONS_LABELS = {
  title: "الإشعارات",
  subtitle: "كل جديد عن طلباتك واشتراكاتك",
  unreadSubtitle: (n: number) => (n === 1 ? "عندك إشعار جديد" : n === 2 ? "عندك إشعاران جديدان" : n <= 10 ? `عندك ${n} إشعارات جديدة` : `عندك ${n} إشعاراً جديداً`),
  filters: "تصفية الإشعارات",
  all: "الكل",
  unread: "غير مقروءة",
  new: "جديد",
  markAll: "تحديد الكل كمقروء",
  markError: "تعذّر تحديث الإشعار. حاول مرة أخرى.",
  today: "اليوم",
  yesterday: "أمس",
  empty: "لا يوجد إشعارات",
  emptyUnread: "لا يوجد إشعارات غير مقروءة",
  justNow: "الآن",
  /** "منذ 10 دقائق", "منذ ساعتين" (Figma); Arabic number agreement. */
  ago: (n: number, unit: "minute" | "hour") => {
    const [one, two, few, many] =
      unit === "minute" ? ["دقيقة", "دقيقتين", "دقائق", "دقيقة"] : ["ساعة", "ساعتين", "ساعات", "ساعة"]
    return `منذ ${n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`}`
  },
  /** "أمس، 10:30 ص" */
  dayTime: (day: string, time: string) => `${day}، ${time}`,
  pages: "صفحات الإشعارات",
  types,
} as const
