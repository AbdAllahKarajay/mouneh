/**
 * @labels adminsLabels
 * @feature super-admin/admins
 * @purpose Arabic UI strings for admin management (Super Admin).
 * @spec concept.md §12
 */
export const adminsLabels = {
  searchPlaceholder: "ابحث بالاسم أو البريد…",
  add: "إضافة مدير",
  empty: "لا يوجد مدراء بعد",
  columns: {
    name: "الاسم",
    email: "البريد الإلكتروني",
    type: "النوع",
    role: "الدور",
    status: "الحالة",
    createdAt: "تاريخ الإضافة",
    actions: "الإجراءات",
  },
  roleType: { super_admin: "مدير النظام", admin: "مدير" },
  status: { active: "نشط", disabled: "موقوف" },
  filterStatus: "الحالة",
  all: "الكل",
  you: "(أنت)",
  actions: {
    details: "التفاصيل",
    edit: "تعديل",
    assignRole: "تغيير الدور",
    activate: "تفعيل",
    deactivate: "إيقاف",
  },
  form: {
    createTitle: "إضافة مدير",
    editTitle: "تعديل بيانات المدير",
    createDescription: "يحدد الخادم طريقة تعيين كلمة المرور الأولى (دعوة أو تعيين مباشر).",
    name: "الاسم",
    email: "البريد الإلكتروني",
    role: "الدور",
    nameRequired: "أدخل الاسم.",
    emailRequired: "أدخل البريد الإلكتروني.",
    emailInvalid: "صيغة البريد الإلكتروني غير صحيحة.",
    roleRequired: "اختر الدور.",
    rolesError: "تعذّر تحميل الأدوار.",
    noRoles: "لا توجد أدوار بعد. أنشئ دوراً من «الأدوار والصلاحيات».",
  },
  assignRole: {
    title: (name: string) => `تغيير دور «${name}»`,
    description: "الصلاحيات تُحدَّث حسب الدور الجديد بعد الحفظ.",
  },
  toggle: {
    deactivateTitle: (name: string) => `إيقاف حساب «${name}»؟`,
    activateTitle: (name: string) => `تفعيل حساب «${name}»؟`,
    deactivateDescription: "لن يتمكن هذا المدير من الدخول إلى اللوحة حتى يُعاد تفعيله.",
    activateDescription: "سيتمكن هذا المدير من الدخول بصلاحيات دوره.",
  },
  details: {
    title: "تفاصيل المدير",
    close: "إغلاق",
  },
  selfNotice: "لا يمكنك تغيير دورك أو إيقاف حسابك بنفسك.",
} as const
