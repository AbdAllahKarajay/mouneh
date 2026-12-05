/**
 * @module shared/chatbot/labels
 * @purpose All Arabic text of the «اسأل مونة» chat (backend handoff: chatbot-frontend-handoff.md).
 * @rules Error texts come from the backend (chat:error.message); these are the UI around them.
 */
export const CHAT_LABELS = {
  open: "افتح محادثة مونة",
  close: "سكّر المحادثة",
  title: "اسأل مونة",
  teaser: "عندك سؤال؟ اسألنا هون",
  dismissTeaser: "إخفاء",
  status: {
    idle: "مساعد مونة الجدّات",
    connecting: "عم نوصل…",
    online: "متصلين، اسأل اللي بدك",
    offline: "انقطع الاتصال، عم نرجع نوصل…",
    stopped: "انقطع الاتصال",
    disabled: "المحادثة مش متاحة هلق",
  },
  welcome: "مرحباً! كيف فينا نساعدك بمونة الجدّات؟",
  suggestionsLabel: "أسئلة مقترحة",
  suggestions: ["كيف أطلب هدية؟", "وين بلاقي اشتراكاتي؟", "كيف بتابع طلبي؟", "شو هي رسالة الجدّة الصوتية؟"],
  privacy: "لا تكتب بيانات شخصية أو كلمات سر أو رموز تحقق هون.",
  placeholder: "اكتب سؤالك…",
  inputLabel: "سؤالك",
  send: "إرسال",
  typing: "مونة عم تكتب",
  you: "أنت",
  bot: "مونة",
  retry: "أعد الإرسال",
  interrupted: "انقطع الرد قبل ما يكمل.",
  reconnect: "أعد الاتصال",
  contact: "تواصل معنا",
  clear: "محادثة جديدة",
  waitFor: (seconds: number) => `بتقدر ترسل بعد ${seconds} ث`,
  remainingToday: (count: number) => (count === 0 ? "خلصت رسائل اليوم" : `باقيلك ${count} ${count === 1 ? "رسالة" : "رسائل"} اليوم`),
  tooLong: (max: number) => `السؤال أطول من ${max} حرف.`,
  replied: (text: string) => `ردّت مونة: ${text}`,
} as const
