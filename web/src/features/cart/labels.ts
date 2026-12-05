/**
 * @module features/cart/labels
 * @purpose All Arabic UI text of the cart (texts copied from Figma «السلة»).
 */
import type { OrderType } from "@/shared/types/api"

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  regular: "شراء عادي",
  shipping: "شحن خارجي",
  event: "طلب مناسبة",
}

export const CART_LABELS = {
  title: "سلتك",
  fromGrandma: (name: string) => `من إيدين ${name}`,
  itemTotal: "إجمالي المنتج",
  remove: (name: string) => `حذف ${name} من السلة`,
  removed: (name: string) => `حذفنا ${name} من سلتك.`,
  undo: "تراجع",
  undoFailed: "ما قدرنا نرجّعه: سلتك تغيّرت. أضفه من صفحة المنتج.",
  increase: "زيادة الكمية",
  decrease: "إنقاص الكمية",
  inStock: (max: number) => `المتوفر: ${max}`,
  overStock: (max: number) => `المتوفر حالياً ${max} فقط. أنقص الكمية لتكمّل طلبك.`,
  outOfStock: "هذا المنتج لم يعد متوفراً. احذفه لتكمّل طلبك.",
  fixStock: "عدّل الكميات غير المتوفرة لتكمّل طلبك.",
  quantity: (name: string) => `كمية ${name}`,
  summary: "ملخص السلة",
  orderType: "نوع الطلب الحالي",
  scheduled: "مجدول",
  scheduledPurchase: "شراء مجدول",
  subtotal: "المجموع الفرعي",
  total: "الإجمالي",
  checkout: "إتمام الطلب",
  deliveryTitle: "موعد التسليم",
  period: (text: string) => `الفترة: ${text}`,
  chooseAtCheckout: "بتختار تاريخ وفترة التسليم عند إتمام الطلب.",
  empty: {
    title: "سلتك لسا ناطرة أطيب منتجات من إيدين جدّاتنا!",
    description: "ما أضفت أي منتج بعد. اختار شي من مطبخ جدّاتنا وخلي نكهات البيت توصلك.",
    action: "تصفّح المنتجات",
  },
} as const
