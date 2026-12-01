export const WEEKLY_SHAM_PLAN = {
  id: "weekly-1",
  name: "صندوق مونة الشام",
  price: "450,000 ل.س",
  path: "/subscriptions/weekly/mouneh-sham",
} as const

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
      { id: "sham", name: "صندوق خيرات الشام" },
      { id: "jams", name: "صندوق مربيات المواسم" },
      { id: "mouneh", name: "صندوق المونة الموسمي" },
    ],
    deliveries: ["مدة الاشتراك: سنة", "4 تسليمات (كل 3 أشهر)"],
    price: "1,200,000 ل.س",
  },
] as const
