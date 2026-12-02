# ملاحظات على الباك (Auth) — 2026-12-02

من تجربة `http://localhost:3000/api/v1` وقراءة كود الـ auth (قراءة فقط). مرتبة بالأهمية:

1. **لا يمكن إتمام OTP محلياً:** `SMS_PROVIDER=console` يسجّل `SMS delivery requested` فقط بلا الرمز (`sms-sender.ts`). يمنع تجربة إنشاء الحساب والاستعادة حتى النهاية.
2. **حد الـ 5 محاولات للـ OTP لا يعمل:** `attempt_count += 1` يُحفظ داخل transaction ثم يُرمى الاستثناء فيُلغى الحفظ (`verifyRegistrationOtp`، `verifyPasswordResetOtp`). الحماية الوحيدة الباقية هي الـ throttle (5 لكل 10 دقائق لكل رقم). (من قراءة الكود، لم يُختبر.)
3. **رسائل 422 بالإنجليزية** والعقد يقول عربي. الواجهة تترجمها حسب الحقل.
4. **429:** الهيدر المتوقع من مكتبة الـ throttle `Retry-After-auth` لا `Retry-After`، وCORS بلا `exposedHeaders` فلا يقرؤه المتصفح. المطلوب: `Retry-After` + `Access-Control-Expose-Headers: Retry-After`.
5. **`GET /me` غير موجود (404)**، وكذلك تعديل الاسم والهاتف وكلمة المرور — يحجب WB-08.
6. **المسؤول يستطيع الدخول من الموقع** (`/auth/login` لكل الأدوار). سؤال: هل نرفض `role != customer` في الموقع؟
7. Swagger الحي: أجسام طلبات الـ Auth فارغة، وبعض الـ IDs أرقام بينما العقد يقول نصوص.
8. كود الخطأ عند reset token غير صالح `BAD_REQUEST` (غير مميّز).
