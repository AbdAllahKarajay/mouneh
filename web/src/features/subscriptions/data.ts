import { ASSETS } from "@/lib/assets"
import type { SubscriptionPlanView } from "@/features/subscriptions/types"

export const WEEKLY_SHAM_PLAN: SubscriptionPlanView = {
  type: "weekly",
  id: "weekly-1",
  name: "صندوق مونة الشام",
  price: 450000,
  badge: "اشتراك أسبوعي",
  duration: "4 أسابيع",
  cadence: "كل أسبوع",
  deliveriesCount: 4,
  coverImage: "/images/weekly-sham-box.png",
  cardImage: ASSETS.subscriptionBox,
  grandma: { name: "أم أحمد", avatar: "/images/weekly-sham-grandma.png" },
  boxId: "mouneh-shami-box",
  deliveriesLabel: "4 تسليمات (مرة أسبوعياً)",
  description: "تشكيلة من أطيب أصناف المونة الشامية البيتية، بتوصلك كل أسبوع من مطبخ جداتنا.",
} as const

export const SEASONAL_SHAM_PLAN: SubscriptionPlanView = {
  type: "seasonal",
  id: "sham",
  name: "صندوق خيرات الشام",
  price: 450000,
  badge: "اشتراك موسمي",
  duration: "12 شهراً",
  cadence: "كل 3 أشهر",
  deliveriesCount: 4,
  coverImage: "/images/weekly-sham-box.png",
  cardImage: ASSETS.subscriptionBox,
  grandma: { name: "أم أحمد", avatar: "/images/weekly-sham-grandma.png" },
  boxId: "mouneh-shami-box",
  deliveriesLabel: "4 تسليمات (مرة كل 3 أشهر)",
  description: "تشكيلة من أطيب أصناف المونة الشامية البيتية، بتوصلك كل ثلاثة أشهر من مطبخ جداتنا.",
} as const

export const SUBSCRIPTION_PLANS = [WEEKLY_SHAM_PLAN, SEASONAL_SHAM_PLAN]

export const SUBSCRIPTION_SECTIONS = [
  {
    id: "weekly",
    title: "الاشتراكات الأسبوعية",
    description: "صناديق متنوعة من طبخات ومونة جداتنا، تصلك أسبوعياً لمدة محددة.",
  },
  {
    id: "seasonal",
    title: "الاشتراكات الموسمية",
    description: "من موسم لموسم، مونة بيتية بنكهة الشام بتوصلك كل ثلاثة أشهر.",
  },
] as const

export const CHECKOUT_STEPS = ["بيانات الاشتراك", "الدفع", "تأكيد الاشتراك"]
export const EXAMPLE_ADDRESSES = [
  { id: "1", label: "دمشق، المزة، شارع الفيلات، بناء رقم 12" },
  { id: "2", label: "دمشق، البرامكة، مقابل وزارة المالية" },
]

// TODO: Use the selected address delivery zone fee.
export const DELIVERY_FEE_PER_DELIVERY = 5000
