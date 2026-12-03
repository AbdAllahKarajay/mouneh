/**
 * @module features/notifications/labels
 * @purpose Arabic UI text of the notifications page (not designed; events from concept §3.9-هـ).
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
  markAll: "تعليم الكل كمقروء",
  markError: "تعذّر تحديث الإشعار. حاول مرة أخرى.",
  today: "اليوم",
  yesterday: "أمس",
  empty: "ما في إشعارات لسا. بنخبرك بكل جديد عن طلباتك.",
  emptyUnread: "قرأت كل إشعاراتك.",
  pages: "صفحات الإشعارات",
  types,
} as const
