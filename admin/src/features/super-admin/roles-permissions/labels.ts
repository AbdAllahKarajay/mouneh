/**
 * @labels rolesLabels
 * @feature super-admin/roles-permissions
 * @purpose Arabic UI strings for roles and the permission matrix.
 * @spec concept.md §12
 */
export const rolesLabels = {
  add: "إضافة دور",
  empty: "لا توجد أدوار بعد",
  columns: {
    name: "الدور",
    description: "الوصف",
    permissions: "عدد الصلاحيات",
    admins: "عدد المدراء",
    actions: "الإجراءات",
  },
  actions: { details: "التفاصيل", edit: "تعديل" },
  form: {
    createTitle: "إضافة دور",
    editTitle: "تعديل الدور",
    description: "حدد الأقسام والعمليات المسموحة لهذا الدور. مفاتيح الصلاحيات تأتي من الخادم.",
    name: "اسم الدور",
    roleDescription: "الوصف",
    permissions: "الصلاحيات",
    nameRequired: "أدخل اسم الدور.",
    permissionsRequired: "اختر صلاحية واحدة على الأقل.",
  },
  matrix: {
    selectAll: "تحديد الكل",
    catalogError: "تعذّر تحميل قائمة الصلاحيات.",
    catalogEmpty: "لا توجد صلاحيات معرّفة في الخادم بعد.",
    selected: (n: number, total: number) => `${n} من ${total}`,
  },
  details: { title: (name: string) => `صلاحيات «${name}»`, close: "إغلاق", none: "لا صلاحيات" },
  superAdminNote: "مدير النظام (Super Admin) لديه وصول كامل دائماً ولا يحتاج دوراً.",
} as const
