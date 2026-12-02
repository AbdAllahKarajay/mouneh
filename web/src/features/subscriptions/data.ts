export const PLAN_COPY = {
  weekly: {
    badge: "اشتراك أسبوعي",
    cadence: "كل أسبوع",
    frequency: "مرة أسبوعياً",
    description: "تشكيلة من أطيب أصناف المونة الشامية البيتية، بتوصلك كل أسبوع من مطبخ جداتنا.",
  },
  seasonal: {
    badge: "اشتراك موسمي",
    cadence: "كل 3 أشهر",
    frequency: "مرة كل 3 أشهر",
    description: "تشكيلة من أطيب أصناف المونة الشامية البيتية، بتوصلك كل ثلاثة أشهر من مطبخ جداتنا.",
  },
} as const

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

export function todayInDamascus() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Damascus" }).format(new Date())
}
