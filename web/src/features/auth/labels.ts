/**
 * @module features/auth/labels
 * @purpose All Arabic UI text of the auth screens (texts copied from Figma "auth").
 */
import { PHONE_ERROR } from "@/shared/lib/phone"

export const AUTH_LABELS = {
  guest: {
    login: "تسجيل الدخول",
    register: "إنشاء حساب جديد",
    browse: "متابعة التصفّح بدون حساب",
    account: {
      title: "أهلاً بك في مونة ستي",
      description: "سجّل دخولك لتوصل لحسابك، وإذا ما عندك حساب فيك تنشئ واحد بدقيقة.",
      benefits: ["تابع طلباتك خطوة بخطوة", "احفظ عناوينك واطلب أسرع", "أدر اشتراكاتك ومواعيد تسليمها"],
    },
    notifications: {
      title: "إشعاراتك بتستناك هون",
      description: "الإشعارات خاصة بحسابك. سجّل دخولك لتشوفها، وإذا ما عندك حساب فيك تنشئ واحد بدقيقة.",
      benefits: ["كل تحديث على حالة طلبك", "تذكير قبل تسليمات اشتراكك", "خبر تفعيل اشتراكك أول ما يصير"],
    },
  },
  login: {
    title: "تسجيل الدخول",
    submit: "تسجيل الدخول",
    forgotPassword: "هل نسيت كلمة المرور؟",
    noAccount: "ليس لديك حساب ؟",
    createAccount: "إنشاء حساب",
    expired: "انتهت جلستك. سجّل الدخول من جديد لتكمل من حيث توقفت.",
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
    lastName: "الاسم الثاني",
    phone: "رقم الهاتف",
    password: "كلمة المرور",
    showPassword: "إظهار كلمة المرور",
    hidePassword: "إخفاء كلمة المرور",
  },
  otp: {
    title: "أدخل رمز التحقق",
    description: "أرسلنا رمزاً من 6 أرقام إلى رقم الهاتف المدخل",
    resend: "إعادة إرسال الرمز",
    submit: "تأكيد الرمز",
    codeLabel: "رمز التحقق",
  },
  forgot: {
    pageTitle: "استعادة كلمة المرور",
    phoneDescription: "اكتب رقم هاتفك المسجّل وبنبعتلك رمز تحقق.",
    sendCode: "إرسال رمز التحقق",
    codeDescription: "أرسلنا رمزاً من 6 أرقام إلى الرقم المدخل. يرجى الإدخال",
    verify: "تأكيد",
    resend: "إعادة إرسال الرمز",
    changePhone: "تغيير الرقم",
    passwordTitle: "تعيين كلمة مرور جديدة",
    passwordDescription: "اختار كلمة مرور قوية بتتذكرها.",
    setPassword: "تعيين كلمة مرور جديدة",
    doneTitle: "تم تغيير كلمة المرور",
    doneDescription: "فيك هلق تسجّل دخولك بكلمة المرور الجديدة.",
    goToLogin: "تسجيل الدخول",
  },
  validation: {
    invalid: "القيمة غير صالحة.",
    nameInvalid: "أدخل اسماً صالحاً (100 حرف كحد أقصى).",
    passwordInvalid: "كلمة المرور بين 8 و128 حرفاً.",
    termsRequired: "يجب الموافقة على الشروط والسياسة.",
    required: "هذا الحقل مطلوب.",
    tooLong: "النص أطول من المسموح.",
    phoneInvalid: PHONE_ERROR,
    passwordMin: "كلمة المرور 8 أحرف على الأقل.",
    passwordMax: "كلمة المرور أطول من المسموح.",
    otpLength: "أدخل الرمز المكوّن من 6 أرقام.",
  },
  genericError: "حدث خطأ غير متوقع. حاول مرة أخرى.",
  rateLimited: (seconds?: number) =>
    seconds ? `محاولات كثيرة. حاول مرة أخرى بعد ${seconds} ثانية.` : "محاولات كثيرة. حاول مرة أخرى بعد قليل.",
} as const

/** Static pages are owned by A; this path is a placeholder until A publishes the route. */
export const TERMS_PATH = "/terms"
