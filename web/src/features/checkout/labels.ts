/**
 * @module features/checkout/labels
 * @purpose All Arabic UI text of the checkout (copied from Figma «إتمام الطلب» عادي/مجدول، شحن، مناسبة).
 * @rules Figma typos are corrected («االعنوان», «حفط»). Texts that contradict the API (payment before the order) are
 *        reworded — see IMPLEMENTATION_PLAN §12 (ك3, ك4).
 */
import { INTERNATIONAL_PHONE_ERROR, PHONE_ERROR } from "@/shared/lib/phone"
import type { EventType, OrderType } from "@/shared/types/api"

export const STEPPER_LABELS = ["التسليم", "الموعد", "خيارات إضافية", "الدفع", "المراجعة"] as const

type StepTitles = { closed: readonly string[]; open: readonly string[] }

export const STEP_TITLES: Record<OrderType, StepTitles> = {
  regular: {
    closed: ["التسليم", "الموعد", "خيارات إضافية", "الدفع", "المراجعة"],
    open: ["عنوان التوصيل", "الموعد", "خيارات إضافية", "طريقة الدفع", "مراجعة الطلب وتأكيده"],
  },
  shipping: {
    closed: ["بيانات الشحن", "تاريخ الإرسال", "خيارات إضافية", "الدفع", "المراجعة"],
    open: ["بيانات الشحن", "تاريخ الإرسال المفضّل", "خيارات إضافية", "الدفع الإلكتروني", "مراجعة الطلب وتأكيده"],
  },
  event: {
    closed: ["معلومات المناسبة", "تاريخ ووقت المناسبة", "خيارات إضافية", "الدفع", "المراجعة"],
    open: ["معلومات المناسبة", "تاريخ ووقت المناسبة", "خيارات إضافية", "الدفع الإلكتروني", "مراجعة الطلب وتأكيده"],
  },
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  wedding: "عرس",
  engagement: "خطوبة",
  graduation: "تخرج",
  birthday: "عيد ميلاد",
  gathering: "عزيمة",
  company_event: "فعالية شركة",
  other: "أخرى",
}

/** Figma options. No endpoint yet (س12, M-10): the Arabic label itself is sent as wrapping_type. */
export const WRAPPING_OPTIONS = ["كرافت وشريط", "خيش وورد مجفّف", "علبة مطرّزة"] as const

export const CHECKOUT_LABELS = {
  title: "إتمام الطلب",
  steps: "خطوات إتمام الطلب",
  locked: "أكمل الخطوة السابقة",
  edit: "تعديل",
  continue: "تابع",
  select: "اختر…",
  summary: {
    title: "ملخص الطلب",
    fromKitchen: (name: string) => `من مطبخ ${name}`,
    tagline: "مونة بيتية محضّرة بمحبة",
    subtotal: "المجموع الفرعي",
    fee: (place?: string) => (place ? `رسوم التوصيل (${place})` : "رسوم التوصيل"),
    feePending: "بعد اختيار العنوان",
    schedule: "موعد التسليم",
    wrapping: "نوع التغليف",
    payment: "الدفع",
    cashUnpaid: "نقدي · غير مدفوع",
    total: "الإجمالي",
  },
  address: {
    add: "إضافة عنوان جديد",
    addTitle: "إضافة عنوان توصيل",
    none: "ما عندك عناوين محفوظة بعد. أضف عنوان التوصيل لنكمّل.",
    save: "حفظ واستخدام العنوان",
    back: "رجوع للعناوين",
    inZone: (zone: string, fee: string) => ["العنوان ضمن منطقة الخدمة ", zone, `، ورسوم التوصيل ${fee}.`] as const,
  },
  schedule: {
    requiredTitle: "اختيار موعد التسليم",
    earliest: "أقرب موعد متاح",
    toggle: "جدولة الطلب",
    toggleHintMadeToOrder: "اختيار تاريخ وفترة التسليم مطلوب للمنتجات التي تُحضَّر عند الطلب.",
    toggleHint: "كل منتجات سلتك جاهزة وبتسمح بالجدولة، فاختيار الموعد اختياري. إذا طفّيته بنسلّمك بأقرب موعد متاح.",
    requiredNotice: (item: string, days: string, date: string) =>
      ["طلبك صار مجدول", ` لأنه فيه ${item} (يُحضَّر عند الطلب${days}). أقرب تاريخ ممكن: ${date}.`] as const,
    days: "تاريخ التسليم",
    periods: "فترة التسليم",
    prepStart: (grandma: string, date: string) => `تبدأ ${grandma} التحضير يوم ${date}.`,
    none: "لا توجد مواعيد توصيل متاحة حالياً.",
    chooseDate: "اختر تاريخ التسليم.",
    choosePeriod: "اختر فترة التسليم.",
  },
  shipping: {
    country: "بلد الوجهة",
    city: "مدينة المستلم",
    name: "اسم المستلم",
    phone: "رقم هاتف المستلم",
    phonePlaceholder: "+ ورمز الدولة أو 0…",
    countryFirst: "اختر البلد أولاً",
    loading: "جارٍ التحميل…",
    loadFailed: "تعذّر التحميل، اضغط للمحاولة مجدداً",
    placeFirst: "البلد والمدينة",
    addressDetail: "الحي، الشارع، البناء…",
    address: "عنوان الشحن الكامل",
    date: "تاريخ الإرسال المفضّل",
    notes: "ملاحظات الشحن (عند الحاجة)",
  },
  event: {
    type: "نوع المناسبة",
    guests: "عدد الأشخاص",
    guestsValue: (n: number) => `${n} شخص`,
    phone: "رقم التواصل",
    zone: "منطقة الخدمة",
    address: "عنوان وموقع المناسبة (منطقة خدمة)",
    placeFirst: "المدينة والمنطقة",
    addressDetail: "الحي، الشارع، البناء…",
    notes: "ملاحظات أو طلبات خاصة",
    date: "تاريخ المناسبة",
    time: "وقت المناسبة",
    leadHint: (days: string, date: string) => `التاريخ يحترم مدة تحضير الأصناف${days}. أقرب تاريخ ممكن: ${date}.`,
    noGift: "الهدية غير متاحة لطلبات المناسبات",
  },
  gift: {
    toggle: "إرسالها كهدية",
    hint: "بنغلّفها وبنكتب البطاقة، وما بنحط فاتورة أو سعر بالصندوق.",
    shippingHint: "تغليف وبطاقة وإخفاء اسم المرسل. وما بنحط فاتورة أو سعر بالصندوق.",
    sameRecipient: (text: string) => `المستلم هو نفسه مستلم الشحن: ${text}.`,
    name: "اسم المستلم",
    phone: "رقم هاتف المستلم",
    zone: "منطقة المستلم",
    address: "عنوان المستلم",
    fromAddress: (zone: string, fee: string) => `منطقة المستلم من العنوان المختار بالخطوة الأولى: ${zone} · رسوم التوصيل ${fee}.`,
    noAddress: "اختر عنوان التوصيل بالخطوة الأولى أولاً.",
    wrapping: "نوع التغليف",
    message: "رسالة البطاقة",
    sender: "اسم المرسل",
    hideSender: "إخفاء اسمي",
    none: "بدون هدية",
    notForShipping: "الهدية غير متاحة لطلبات الشحن حالياً",
    giftFor: (name: string) => `هدية لـ ${name}`,
  },
  payment: {
    cashHint: "ادفع نقداً عند وصول طلبك",
    electronicHint: "سيتم الانتقال إلى بوابة الدفع لإتمام العملية.",
    electronicNote: "بعد تأكيد الطلب بننقلك لبوابة الدفع، وبس ينجح الدفع بيتأكد طلبك وبيصير مدفوع.",
    shippingNote: "طلبات الشحن بتنقبل بالدفع الإلكتروني بس، ولا تأكّدها الإدارة قبل تأكيد الدفع. إذا انرفض الطلب بيرجع المبلغ.",
    eventNote: "الدفع الإلكتروني إلزامي لطلبات المناسبات. بتراجعه الإدارة وتتأكد من قدرة الجدّة على التجهيز بالموعد.",
    choose: "اختر طريقة الدفع.",
    none: "لا توجد طريقة دفع متاحة حالياً.",
    cash: "نقدي عند التسليم",
    electronic: "إلكتروني",
  },
  card: {
    title: "بيانات البطاقة",
    holder: "اسم حامل البطاقة",
    holderPlaceholder: "أدخل اسم حامل البطاقة كما يظهر على البطاقة",
    number: "رقم البطاقة",
    expiry: "تاريخ الانتهاء",
    expiryPick: "اختيار تاريخ الانتهاء",
    year: "السنة",
    cvv: "رمز الأمان",
    missing: "بيانات البطاقة ما بتنحفظ عنا، فرجاع عبّيها قبل ما تأكّد الطلب.",
    fill: "إدخال بيانات البطاقة",
    errors: {
      holder: "اكتب اسم حامل البطاقة.",
      numberLength: "رقم البطاقة لازم يكون 16 رقم.",
      expiry: "اختار تاريخ الانتهاء.",
      cvv: "رمز الأمان 3 أو 4 أرقام.",
    },
  },
  review: {
    delivery: "التسليم",
    schedule: "الموعد",
    gift: "الهدية",
    payment: "الدفع",
    confirm: (total: string) => `تأكيد الطلب · ${total}`,
  },
  popups: {
    priceTitle: "تغيّرت الأسعار",
    priceItem: (name: string, now: string, before: string) => `سعر ${name} صار ${now} بدل ${before}.`,
    priceTotal: (total: string) => `الإجمالي الجديد ${total}. ما منقدر ننشئ الطلب قبل ما توافق على المبلغ الجديد.`,
    backToCart: "رجوع للسلة",
    accept: "أوافق وأتابع",
    zoneTitle: "عنوانك خارج مناطق الخدمة",
    zoneText: "المنطقة اللي اخترتها ما عليها توصيل حالياً. اختار عنوان ثاني من مناطق الخدمة.",
    zoneAction: "اختيار عنوان آخر",
    dateTitle: "الموعد غير متاح",
    dateLead: (days: string, date: string) => `التاريخ اللي اخترته أبكر من مدة تحضير الأصناف${days}. أقرب تاريخ: ${date}.`,
    dateText: "الموعد اللي اخترته ما عاد متاح. اختار موعد ثاني.",
    dateAction: "اختيار موعد آخر",
  },
  placed: {
    close: "إغلاق",
    title: "تم تأكيد طلبك",
    text: "سيصل طلبك في الوقت المحدد",
    browse: "إكمال التصفح",
    orders: "مشاهدة طلباتي",
    pendingTitle: "استلمنا طلبك",
    pendingText: "طلبك بانتظار إتمام الدفع الإلكتروني.",
    failedText: "طلبك محفوظ، بس ما قدرنا نكمّل الدفع الإلكتروني.",
    retryPayment: "إعادة محاولة الدفع",
    resumePayment: "استكمال الدفع",
  },
  validation: {
    required: "هذا الحقل مطلوب.",
    tooLong: "النص أطول من المسموح.",
    phone: PHONE_ERROR,
    phoneAbroad: INTERNATIONAL_PHONE_ERROR,
    guests: "أدخل عدداً صحيحاً (1 على الأقل).",
    past: "لا يمكن اختيار تاريخ في الماضي.",
    time: "اختر وقت المناسبة.",
  },
  errors: {
    generic: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    maybePlaced: "انقطع الاتصال قبل ما يوصلنا الرد، وممكن يكون طلبك انسجّل. تأكّد من «طلباتي» قبل ما تعيد المحاولة.",
    rateLimited: "محاولات كثيرة. حاول مرة أخرى بعد قليل.",
    invalid: "بعض البيانات غير صالحة. راجعها وحاول مرة أخرى.",
    productsRefused: (names: string[]) =>
      names.length === 1
        ? `«${names[0]}» لم يعد متاحاً للطلب. احذفه من سلتك وحاول مرة أخرى.`
        : `هذه المنتجات لم تعد متاحة للطلب: ${names.join("، ")}. احذفها من سلتك وحاول مرة أخرى.`,
    PRODUCT_NOT_AVAILABLE: "أحد منتجات السلة لم يعد متاحاً. عدّل سلتك وحاول مرة أخرى.",
    OUT_OF_STOCK: "الكمية المطلوبة من أحد المنتجات غير متوفرة. عدّل سلتك وحاول مرة أخرى.",
    CHANNEL_NOT_ALLOWED: "أحد منتجات السلة غير متاح لهذا النوع من الطلبات.",
    MULTIPLE_GRANDMAS: "منتجات الطلب لازم تكون من جدّة واحدة.",
    GRANDMA_UNAVAILABLE: "الجدّة غير متاحة حالياً لاستقبال الطلبات.",
    COUNTRY_NOT_SUPPORTED: "بلد الوجهة غير مدعوم حالياً.",
    SCHEDULING_INCOMPLETE: "اختر تاريخ التسليم وفترته معاً.",
    SCHEDULING_REQUIRED: "اختر تاريخ التسليم وفترته، لأن طلبك فيه منتج يُحضَّر عند الطلب.",
    GIFT_NOT_ALLOWED: "خيار الهدية غير متاح لهذا الطلب.",
    CASH_NOT_ALLOWED: "الدفع النقدي غير متاح لهذا الطلب.",
    PAYMENT_METHOD_INACTIVE: "طريقة الدفع لم تعد متاحة. اختر طريقة أخرى.",
    ELECTRONIC_PAYMENT_REQUIRED: "هذا الطلب يُدفع إلكترونياً فقط.",
  },
} as const

/** " (3 أيام)" — empty when there is no lead time. */
export function leadDays(days: number): string {
  if (days <= 0) return ""
  if (days === 1) return " (يوم واحد)"
  if (days === 2) return " (يومين)"
  return days <= 10 ? ` (${days} أيام)` : ` (${days} يوماً)`
}
