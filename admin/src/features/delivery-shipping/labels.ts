/**
 * @labels deliveryShippingLabels
 * @feature delivery-shipping
 * @purpose Arabic UI strings for the delivery & shipping section.
 * @spec concept.md §9, §11.9
 */
export type ManagedEntityLabels = {
  title: string
  description: string
  add: string
  addTitle: string
  editTitle: string
  nameLabel: string
  emptyTitle: string
  deactivateTitle: (name: string) => string
  activateTitle: (name: string) => string
  deactivateDescription: string
  activateDescription: string
}

export const deliveryShippingLabels = {
  tabs: {
    local: "التوصيل المحلي",
    international: "الشحن الخارجي",
  },
  common: {
    name: "الاسم",
    fee: "الرسوم",
    status: "الحالة",
    active: "مفعّل",
    inactive: "معطّل",
    activeField: "مفعّل للعملاء",
    actions: "الإجراءات",
    edit: "تعديل",
    activate: "تفعيل",
    deactivate: "تعطيل",
    save: "حفظ",
    cancel: "إلغاء",
    nameRequired: "أدخل الاسم.",
    nameTooLong: "الاسم طويل جداً (100 حرف كحد أقصى).",
    feeRequired: "أدخل الرسوم.",
    feeInvalid: "الرسوم يجب أن تكون رقماً يساوي صفراً أو أكثر.",
    feeHint: "القيمة كما تُحفظ في النظام؛ العملة من إعدادات النظام.",
    readOnlyNotice: "تعديل هذه الإعدادات يتطلب صلاحية «إعدادات الشحن والتوصيل».",
  },
  ordersLink: {
    localTitle: "طلبات التوصيل المحلي",
    localDescription: "متابعة الطلبات المحلية تتم من جدول الطلبات الموحد بحالة الطلب نفسها، دون حالات توصيل مستقلة.",
    localAction: "عرض الطلبات المحلية",
    shippingTitle: "طلبات الشحن الخارجي",
    shippingDescription: "مراجعة طلبات الشحن وبيانات المستلمين وأرقام التتبع من جدول الطلبات.",
    shippingAction: "عرض طلبات الشحن",
  },
  schedulePending: {
    title: "أيام وفترات التوصيل والإجازات",
    description:
      "أيام التوصيل وفتراتها وأيام الإجازة والحد الأدنى للتجهيز ستُضاف بعد الاتفاق على العقد مع الـ Backend.",
  },
  zones: {
    title: "مناطق الخدمة",
    description: "المناطق التي يتم التوصيل إليها ورسوم التوصيل لكل منطقة.",
    add: "إضافة منطقة",
    addTitle: "إضافة منطقة خدمة",
    editTitle: "تعديل منطقة الخدمة",
    nameLabel: "اسم المنطقة",
    emptyTitle: "لا توجد مناطق خدمة بعد",
    deactivateTitle: (name: string) => `تعطيل منطقة «${name}»؟`,
    activateTitle: (name: string) => `تفعيل منطقة «${name}»؟`,
    deactivateDescription: "لن يتمكن العملاء من اختيار هذه المنطقة في الطلبات الجديدة.",
    activateDescription: "ستصبح المنطقة متاحة للعملاء في الطلبات الجديدة.",
  } satisfies ManagedEntityLabels,
  countries: {
    title: "بلدان الشحن",
    description: "البلدان المدعومة للشحن الخارجي ورسوم الشحن المحددة مسبقاً لكل بلد.",
    add: "إضافة بلد",
    addTitle: "إضافة بلد شحن",
    editTitle: "تعديل بلد الشحن",
    nameLabel: "اسم البلد",
    emptyTitle: "لا توجد بلدان شحن بعد",
    deactivateTitle: (name: string) => `تعطيل الشحن إلى «${name}»؟`,
    activateTitle: (name: string) => `تفعيل الشحن إلى «${name}»؟`,
    deactivateDescription: "لن يظهر هذا البلد للعملاء في طلبات الشحن الجديدة.",
    activateDescription: "سيظهر هذا البلد للعملاء في طلبات الشحن الجديدة.",
  } satisfies ManagedEntityLabels,
  companies: {
    title: "شركات الشحن",
    description: "الشركات المعتمدة لتسليم الشحنات الخارجية.",
    add: "إضافة شركة",
    addTitle: "إضافة شركة شحن",
    editTitle: "تعديل شركة الشحن",
    nameLabel: "اسم الشركة",
    emptyTitle: "لا توجد شركات شحن بعد",
    deactivateTitle: (name: string) => `تعطيل شركة «${name}»؟`,
    activateTitle: (name: string) => `تفعيل شركة «${name}»؟`,
    deactivateDescription: "لن تظهر هذه الشركة عند تسجيل شحنة جديدة.",
    activateDescription: "ستظهر هذه الشركة عند تسجيل شحنة جديدة.",
  } satisfies ManagedEntityLabels,
} as const
