const mySubscriptions = "الانتقال إلى اشتراكاتي"
const home = "العودة للرئيسية"

export const PAYMENT_RESULT_LABELS = {
  succeeded: {
    title: "تم تفعيل اشتراكك بنجاح",
    intro: "صارت مونة ستي جزء من بيتك",
    description: "جهّز حالك لتستقبل نكهة البيت وحكايات الجدّات مع كل صندوق.",
    primary: mySubscriptions,
    secondary: home,
  },
  failed: {
    title: "تعذر إتمام عملية الدفع",
    description: "لم نتمكن من معالجة عملية الدفع في الوقت الحالي",
    reasonsTitle: "قد يكون السبب أحد الأمور التالية:",
    reasons: ["مشكلة في بيانات البطاقة", "عدم توفر رصيد كاف", "رفض العملية من البنك"],
    primary: "إعادة المحاولة",
    secondary: home,
  },
  timeout: {
    title: "انتهت مهلة الدفع",
    description: "انتهت المهلة المحددة لإتمام عملية الدفع وتم إلغاء اشتراكك تلقائيا",
    followUp: "يمكنك الاشتراك مجدد في اي وقت",
    primary: "الاشتراك مجددا",
    secondary: mySubscriptions,
  },
}
