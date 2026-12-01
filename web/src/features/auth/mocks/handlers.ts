/**
 * @module features/auth/mocks/handlers
 * @purpose MSW handlers for every Auth endpoint + GET /me, returning exactly the Swagger shapes.
 * @rules - Base path /api/v1 (same as VITE_API_BASE_URL default). Errors use the ErrorResponse envelope.
 *        - 422 details carry field paths; 409 CONFLICT for a registered phone; 400 INVALID_OTP; 401 bad login;
 *          429 + Retry-After for MOCK_RATE_LIMITED_PHONE. Forgot-password answers 202 for any phone (no enumeration).
 *        - Test values: see auth-mock-db.ts header.
 * @used-by src/mocks/handlers.ts (dev only, VITE_API_MOCKING)
 * @spec swagger Auth tag (lines 106–330) · AuthResponse · OtpSentResponse · ErrorResponse
 */
import { delay, http, HttpResponse } from "msw"
import type { ErrorDetail } from "@/shared/types/api"
import { authMockDb, MOCK_OTP_CODE, MOCK_RATE_LIMITED_PHONE } from "./auth-mock-db"

const API = "/api/v1"

function error(status: number, code: string, message: string, details?: ErrorDetail[], headers?: HeadersInit) {
  return HttpResponse.json({ error: { code, message, details } }, { status, headers })
}

function validation(details: ErrorDetail[]) {
  return error(422, "VALIDATION_ERROR", "يرجى تصحيح الحقول المحددة.", details)
}

function rateLimited() {
  return error(429, "TOO_MANY_REQUESTS", "محاولات كثيرة. حاول مرة أخرى بعد قليل.", undefined, { "Retry-After": "30" })
}

function otpSent(phone: string) {
  return HttpResponse.json({ phone, expires_at: new Date(Date.now() + 5 * 60_000).toISOString() }, { status: 202 })
}

type Body = Record<string, unknown>
const str = (v: unknown) => (typeof v === "string" ? v : "")

export const authHandlers = [
  http.post(`${API}/auth/register`, async ({ request }) => {
    await delay(500)
    const b = (await request.json()) as Body
    const phone = str(b.phone)
    if (phone === MOCK_RATE_LIMITED_PHONE) return rateLimited()

    const details: ErrorDetail[] = []
    if (!str(b.first_name).trim()) details.push({ field: "first_name", code: "required", message: "الاسم الأول مطلوب." })
    if (!str(b.last_name).trim()) details.push({ field: "last_name", code: "required", message: "الكنية مطلوبة." })
    if (phone.length < 6) details.push({ field: "phone", code: "invalid", message: "رقم الهاتف غير صالح." })
    if (str(b.password).length < 8) details.push({ field: "password", code: "min_length", message: "كلمة المرور 8 أحرف على الأقل." })
    if (b.password !== b.confirm_password)
      details.push({ field: "confirm_password", code: "mismatch", message: "كلمتا المرور غير متطابقتين." })
    if (b.accept_terms !== true) details.push({ field: "accept_terms", code: "required", message: "يجب الموافقة على الشروط." })
    if (details.length) return validation(details)

    if (authMockDb.findAccount(phone)) return error(409, "CONFLICT", "رقم الهاتف مسجّل مسبقاً.")
    authMockDb.savePending(phone, {
      firstName: str(b.first_name).trim(),
      lastName: str(b.last_name).trim(),
      password: str(b.password),
    })
    return otpSent(phone)
  }),

  http.post(`${API}/auth/register/verify-otp`, async ({ request }) => {
    await delay(500)
    const b = (await request.json()) as Body
    const phone = str(b.phone)
    if (!/^\d{6}$/.test(str(b.code)))
      return validation([{ field: "code", code: "pattern", message: "الرمز 6 أرقام." }])
    if (str(b.code) !== MOCK_OTP_CODE || !authMockDb.hasPending(phone))
      return error(400, "INVALID_OTP", "رمز التحقق غير صحيح أو منتهي الصلاحية.")
    const reg = authMockDb.takePending(phone)!
    const user = authMockDb.createAccount(phone, reg)
    return HttpResponse.json(authMockDb.issueTokens(user), { status: 201 })
  }),

  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(500)
    const b = (await request.json()) as Body
    const phone = str(b.phone)
    if (phone === MOCK_RATE_LIMITED_PHONE) return rateLimited()
    const details: ErrorDetail[] = []
    if (!phone) details.push({ field: "phone", code: "required", message: "رقم الهاتف مطلوب." })
    if (!str(b.password)) details.push({ field: "password", code: "required", message: "كلمة المرور مطلوبة." })
    if (details.length) return validation(details)
    const account = authMockDb.findAccount(phone)
    if (!account || account.password !== str(b.password))
      return error(401, "INVALID_CREDENTIALS", "رقم الهاتف أو كلمة المرور غير صحيحة.")
    if (account.user.status === "disabled") return error(403, "ACCOUNT_DISABLED", "هذا الحساب معطّل.")
    return HttpResponse.json(authMockDb.issueTokens(account.user))
  }),

  http.post(`${API}/auth/refresh`, async ({ request }) => {
    const b = (await request.json()) as Body
    const rotated = authMockDb.rotate(str(b.refresh_token))
    return rotated ? HttpResponse.json(rotated) : error(401, "UNAUTHORIZED", "انتهت الجلسة. سجّل الدخول مجدداً.")
  }),

  http.post(`${API}/auth/logout`, async ({ request }) => {
    const b = (await request.json()) as Body
    authMockDb.revoke(str(b.refresh_token))
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(`${API}/auth/password/forgot`, async ({ request }) => {
    await delay(500)
    const b = (await request.json()) as Body
    const phone = str(b.phone)
    if (phone === MOCK_RATE_LIMITED_PHONE) return rateLimited()
    if (phone.length < 6) return validation([{ field: "phone", code: "invalid", message: "رقم الهاتف غير صالح." }])
    return otpSent(phone)
  }),

  http.post(`${API}/auth/password/verify-otp`, async ({ request }) => {
    await delay(500)
    const b = (await request.json()) as Body
    if (str(b.code) !== MOCK_OTP_CODE || !authMockDb.findAccount(str(b.phone)))
      return error(400, "INVALID_OTP", "رمز التحقق غير صحيح أو منتهي الصلاحية.")
    return HttpResponse.json({ reset_token: authMockDb.issueResetToken(str(b.phone)) })
  }),

  http.post(`${API}/auth/password/reset`, async ({ request }) => {
    await delay(500)
    const b = (await request.json()) as Body
    if (str(b.password).length < 8)
      return validation([{ field: "password", code: "min_length", message: "كلمة المرور 8 أحرف على الأقل." }])
    const phone = authMockDb.takeResetToken(str(b.reset_token))
    if (!phone) return error(400, "INVALID_RESET_TOKEN", "انتهت صلاحية طلب الاستعادة. ابدأ من جديد.")
    authMockDb.setPassword(phone, str(b.password))
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(`${API}/me`, ({ request }) => {
    const user = authMockDb.userFromAccessToken(request.headers.get("Authorization"))
    return user ? HttpResponse.json(user) : error(401, "UNAUTHORIZED", "انتهت الجلسة. سجّل الدخول مجدداً.")
  }),
]
