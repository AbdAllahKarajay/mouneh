export const WEEKLY_SHAM_PLAN = {
  id: "weekly-1",
  name: "صندوق مونة الشام",
  price: 450000,
  path: "/subscriptions/weekly/mouneh-sham",
  badge: "اشتراك أسبوعي",
  duration: "4 أسابيع",
  cadence: "كل أسبوع",
  deliveryCount: "4 تسليمات (مرة أسبوعياً)",
  description: "تشكيلة من أطيب أصناف المونة الشامية البيتية، بتوصلك كل أسبوع من مطبخ جداتنا.",
} as const

export const SEASONAL_SHAM_PLAN = {
  id: "sham",
  name: "صندوق خيرات الشام",
  price: 450000,
  path: "/subscriptions/seasonal/sham",
  badge: "اشتراك موسمي",
  duration: "12 شهراً",
  cadence: "كل 3 أشهر",
  deliveryCount: "4 تسليمات (مرة كل 3 أشهر)",
  description: "تشكيلة من أطيب أصناف المونة الشامية البيتية، بتوصلك كل ثلاثة أشهر من مطبخ جداتنا.",
} as const

export type SubscriptionDetailPlan = typeof WEEKLY_SHAM_PLAN | typeof SEASONAL_SHAM_PLAN

export const SUBSCRIPTION_SECTIONS = [
  {
    id: "weekly",
    title: "الاشتراكات الأسبوعية",
    description: "صناديق متنوعة من طبخات ومونة جداتنا، تصلك أسبوعياً لمدة محددة.",
    plans: [
      WEEKLY_SHAM_PLAN,
      { id: "weekly-2", name: "صندوق الطبخات الأسبوعي" },
      { id: "weekly-3", name: "صندوق الطبخات الأسبوعي" },
    ],
    deliveries: ["عدد التسليمات: 4 (مرة أسبوعياً)"],
    price: "400,000 ل.س",
  },
  {
    id: "seasonal",
    title: "الاشتراكات الموسمية",
    description: "من موسم لموسم، مونة بيتية بنكهة الشام بتوصلك كل ثلاثة أشهر.",
    plans: [
      SEASONAL_SHAM_PLAN,
      { id: "jams", name: "صندوق مربيات المواسم" },
      { id: "mouneh", name: "صندوق المونة الموسمي" },
    ],
    deliveries: ["مدة الاشتراك: سنة", "4 تسليمات (كل 3 أشهر)"],
    price: "1,200,000 ل.س",
  },
] as const
