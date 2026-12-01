/**
 * @module features/auth/labels
 * @purpose All Arabic UI text of the auth screens (texts copied from Figma "auth").
 */
export const AUTH_LABELS = {
  brandAlt: "مونة",
  login: {
    title: "أهلاً بعودتك",
    submit: "متابعة العملية",
    forgotPassword: "نسيت كلمة المرور؟",
    noAccount: "ليس لديك حساب ؟",
    createAccount: "إنشاء حساب",
  },
  register: {
    title: "إنشاء حساب",
    submit: "إنشاء حساب",
    termsPrefix: "أوافق على ",
    termsLink: "شروط الاستخدام وسياسة الخصوصية",
    haveAccount: "لديك حساب ؟",
    login: "تسجيل دخول",
  },
  fields: {
    firstName: "الاسم الأول",
    lastName: "الكنية",
    phone: "رقم الهاتف",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    showPassword: "إظهار كلمة المرور",
    hidePassword: "إخفاء كلمة المرور",
    countryCode: "+963",
    countryName: "سوريا",
  },
  otp: {
    title: "أدخل رمز التحقق",
    description: "أرسلنا رمزاً من 6 أرقام إلى رقم الهاتف المدخل",
    resend: "إعادة إرسال الرمز",
    submit: "تأكيد الرمز",
    close: "إغلاق",
    codeLabel: "رمز التحقق",
  },
  forgot: {
    pageTitle: "استعادة كلمة المرور",
    phoneTitle: "رقم الهاتف",
    phoneDescription: "اكتب رقم هاتفك المسجّل وبنبعتلك رمز تحقق.",
    phoneLabel: "رقم الهاتف",
    sendCode: "إرسال الرمز",
    codeTitle: "أدخل رمز التحقق",
    codeDescription: "أرسلنا رمزاً من 6 أرقام إلى الرقم المدخل.",
    verify: "تحقق",
    resend: "إعادة إرسال الرمز",
    changePhone: "تغيير الرقم",
    passwordTitle: "كلمة مرور جديدة",
    passwordDescription: "اختار كلمة مرور قوية بتتذكرها.",
    passwordLabel: "كلمة المرور الجديدة",
    setPassword: "تعيين كلمة المرور",
    doneTitle: "تم تغيير كلمة المرور",
    doneDescription: "تقدر هلق تسجل دخولك بكلمة المرور الجديدة.",
    goToLogin: "تسجيل الدخول",
  },
  validation: {
    required: "هذا الحقل مطلوب.",
    tooLong: "النص أطول من المسموح.",
    phoneInvalid: "رقم الهاتف غير صالح.",
    passwordMin: "كلمة المرور 8 أحرف على الأقل.",
    passwordMax: "كلمة المرور أطول من المسموح.",
    passwordMismatch: "كلمتا المرور غير متطابقتين.",
    otpLength: "أدخل الرمز المكوّن من 6 أرقام.",
  },
  rateLimited: (seconds?: number) =>
    seconds ? `محاولات كثيرة. حاول مرة أخرى بعد ${seconds} ثانية.` : "محاولات كثيرة. حاول مرة أخرى بعد قليل.",
} as const

/** Static pages are owned by A; this path is a placeholder until A publishes the route. */
export const TERMS_PATH = "/terms"
