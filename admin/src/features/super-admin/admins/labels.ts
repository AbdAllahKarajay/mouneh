/**
 * @labels adminsLabels
 * @feature super-admin/admins
 * @purpose Arabic UI strings for admin management with custom permissions.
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
    permissions: "الصلاحيات",
    status: "الحالة",
    createdAt: "تاريخ الإضافة",
    actions: "الإجراءات",
  },
  roleType: { super_admin: "مدير النظام", admin: "مدير" },
  fullAccess: "كل الصلاحيات",
  permissionsCount: (n: number) => (n === 0 ? "بلا صلاحيات" : `${n} صلاحية`),
  status: { active: "نشط", disabled: "موقوف" },
  filterStatus: "الحالة",
  all: "الكل",
  you: "(أنت)",
  actions: {
    details: "التفاصيل",
    edit: "تعديل البيانات",
    permissions: "تعديل الصلاحيات",
    activate: "تفعيل",
    deactivate: "إيقاف",
    delete: "حذف",
  },
  form: {
    createTitle: "إضافة مدير",
    editTitle: "تعديل بيانات المدير",
    createDescription: "أدخل بيانات المدير واختر صلاحياته بشكل فردي من القائمة.",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    passwordHint: "8 أحرف على الأقل، وتحتوي على حرف ورقم.",
    permissions: "الصلاحيات",
    nameRequired: "أدخل الاسم الكامل.",
    emailRequired: "أدخل البريد الإلكتروني.",
    emailInvalid: "صيغة البريد الإلكتروني غير صحيحة.",
    passwordRequired: "أدخل كلمة المرور.",
    passwordWeak: "كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف ورقم.",
    confirmRequired: "أعد إدخال كلمة المرور.",
    confirmMismatch: "كلمتا المرور غير متطابقتين.",
    permissionsRequired: "اختر صلاحية واحدة على الأقل.",
  },
  permissionsDialog: {
    title: (name: string) => `صلاحيات «${name}»`,
    description: "اختر الصلاحيات المسموحة لهذا المدير. تُطبّق بعد الحفظ.",
  },
  toggle: {
    deactivateTitle: (name: string) => `إيقاف حساب «${name}»؟`,
    activateTitle: (name: string) => `تفعيل حساب «${name}»؟`,
    deactivateDescription: "لن يتمكن هذا المدير من الدخول إلى اللوحة حتى يُعاد تفعيله.",
    activateDescription: "سيتمكن هذا المدير من الدخول بصلاحياته.",
  },
  remove: {
    title: (name: string) => `حذف حساب «${name}»؟`,
    description: "سيُحذف الحساب نهائياً ولن يتمكن صاحبه من الدخول. لا يمكن التراجع عن هذا الإجراء.",
  },
  details: {
    title: "تفاصيل المدير",
    permissions: "الصلاحيات الممنوحة",
    superAdminAccess: "مدير النظام لديه وصول كامل لكل الأقسام والعمليات.",
    close: "إغلاق",
  },
  selfNotice: "لا يمكنك تعديل صلاحياتك أو إيقاف أو حذف حسابك بنفسك.",
} as const
