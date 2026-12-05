/**
 * @module shared/chatbot/labels
 * @purpose All Arabic text of the «مساعد مونة» chat (Figma «حالات عرض الشات بوت» + backend handoff chatbot-frontend-handoff.md).
 * @rules Error texts from the backend (chat:error.message) are shown as they come; these are the texts around them.
 *        Texts drawn in Figma are kept word for word; the states Figma does not draw follow the same voice.
 */
export const CHAT_LABELS = {
  open: "افتح محادثة مساعد مونة",
  close: "سكّر المحادثة",
  title: "مساعد مونة",
  subtitle: "يساعدك تستخدم الموقع",
  teaser: "كيف بقدر ساعدك؟",
  dismissTeaser: "إخفاء",
  status: {
    idle: "غير متصل",
    connecting: "عم نتصل",
    online: "متصل",
    offline: "عم نرجع نتصل",
    stopped: "غير متصل",
    disabled: "غير متاح",
  },
  welcome: "مرحباً! كيف يمكنني مساعدتك في استخدام مونة الجدّات؟",
  suggestionsLabel: "أسئلة مقترحة",
  /** The first two show under the welcome; after a reply, the next two not asked yet. */
  suggestions: ["كيف أطلب هدية؟", "أين أجد اشتراكاتي؟", "شو التغليف المتاح؟", "كيف بتابع طلبي؟", "شو هي رسالة الجدّة الصوتية؟"],
  privacy: "يرجى عدم كتابة بيانات شخصية أو كلمات مرور أو رموز تحقق هنا.",
  inputLabel: "سؤالك",
  placeholder: {
    ready: "اكتب سؤالك هنا...",
    preparing: "عم يجهز الرد...",
    writing: "عم يكتب الرد...",
    connecting: "عم نتصل...",
    waiting: "بانتظار الاتصال...",
    stopped: "غير متصل",
    disabled: "المحادثة غير متاحة",
    cooldown: "استنى شوي قبل السؤال الجاي...",
  },
  send: "إرسال",
  typing: "مونة عم تجهز الرد",
  you: "أنت",
  bot: "مونة",
  cutReply: "انقطع الرد قبل ما يكتمل. تجاهلنا الجزء الناقص.",
  retry: "إعادة إرسال سؤالك",
  reconnecting: "انقطع الاتصال، عم نحاول نرجع نتصل..",
  stopped: "انتهت الجلسة. اضغط لتبدأ الاتصال من جديد.",
  reconnect: "إعادة الاتصال",
  disabled: "المحادثة مع المساعد مش متاحة هلق. فيك تتواصل معنا مباشرة.",
  contact: "تواصل معنا",
  waitFor: (seconds: number) => `بتقدر تسأل بعد ${formatWait(seconds)}`,
  dismiss: "إخفاء التنبيه",
  clear: "محادثة جديدة",
  remainingToday: (count: number) =>
    count === 0 ? "خلصت أسئلة اليوم" : `باقيلك ${count === 1 ? "سؤال واحد" : count === 2 ? "سؤالين" : `${count} أسئلة`} اليوم`,
  tooLong: (max: number) => `السؤال أطول من ${max} حرف.`,
  replied: (text: string) => `ردّت مونة: ${text}`,
} as const

function formatWait(seconds: number) {
  if (seconds < 60) return `${seconds} ث`
  const minutes = Math.ceil(seconds / 60)
  if (minutes < 60) return `${minutes} د`
  return `${Math.ceil(minutes / 60)} س`
}
