/**
 * @labels authLabels
 * @feature auth
 * @purpose Arabic UI strings for the admin login and user menu.
 */
export const authLabels = {
  title: "تسجيل الدخول",
  subtitle: "أدخل بياناتك للدخول إلى لوحة الإدارة",
  phone: "رقم الهاتف",
  phoneHint: "10 أرقام، أو + مع رمز الدولة ثم الرقم.",
  password: "كلمة المرور",
  showPassword: "إظهار كلمة المرور",
  hidePassword: "إخفاء كلمة المرور",
  submit: "دخول",
  submitting: "جارٍ الدخول…",
  checkingSession: "جارٍ التحقق من الجلسة…",
  validation: {
    phoneRequired: "أدخل رقم الهاتف.",
    phoneInvalid: "رقم الهاتف لازم يكون 10 أرقام، أو يبدأ بـ + ورمز الدولة (حتى 3 أرقام) ثم الرقم.",
    passwordRequired: "أدخل كلمة المرور.",
  },
  invalidCredentials: "رقم الهاتف أو كلمة المرور غير صحيحة.",
  accountDisabled: "هذا الحساب معطّل. تواصل مع مدير النظام.",
  notAdminAccount: "هذا الحساب ليس حساب إدارة.",
  userMenu: {
    superAdmin: "مدير النظام",
    admin: "مدير",
    logout: "تسجيل الخروج",
  },
} as const
