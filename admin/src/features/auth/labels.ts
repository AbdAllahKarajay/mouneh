/**
 * @labels authLabels
 * @feature auth
 * @purpose Arabic UI strings for the admin login and user menu.
 */
export const authLabels = {
  title: "تسجيل الدخول",
  subtitle: "أدخل بياناتك للدخول إلى لوحة الإدارة",
  email: "البريد الإلكتروني",
  emailPlaceholder: "name@example.com",
  password: "كلمة المرور",
  showPassword: "إظهار كلمة المرور",
  hidePassword: "إخفاء كلمة المرور",
  submit: "دخول",
  submitting: "جارٍ الدخول…",
  checkingSession: "جارٍ التحقق من الجلسة…",
  validation: {
    emailRequired: "أدخل البريد الإلكتروني.",
    emailInvalid: "صيغة البريد الإلكتروني غير صحيحة.",
    passwordRequired: "أدخل كلمة المرور.",
  },
  invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  userMenu: {
    superAdmin: "مدير النظام",
    admin: "مدير",
    logout: "تسجيل الخروج",
  },
} as const
