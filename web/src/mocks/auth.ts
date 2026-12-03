import { delay, http, HttpResponse, type PathParams } from "msw"
import type { Schemas } from "@/api/contract"
import { authDemoAccount, MOCK_OTP_CODE, MOCK_RATE_LIMITED_PHONE, MOCK_WHATSAPP_PHONE } from "@/features/auth/mocks/auth-fixtures"
import type { OtpSentResponse } from "@/shared/types/api"
import { mockError, nextId, timestamp, unauthorized } from "./support"

type Credentials = { user: Schemas["User"]; password: string }
const demoPhone = "+963900000000"
const demoPassword = "MonehDemo123"
const accounts = new Map<string, Credentials>()
const tokens = new Map<string, { userId: string; refreshToken?: string; accessExpiresAt: number }>()
const registrations = new Map<string, Schemas["RegisterRequest"]>()
const resetTokens = new Map<string, string>()
const resetRequested = new Set<string>()
export const phoneChanges = new Map<string, string>()
export const mockOtp = MOCK_OTP_CODE

accounts.set("1", {
  user: { id: "1", role: "customer", first_name: "زبون", last_name: "تجريبي", phone: demoPhone, status: "active", created_at: timestamp(), updated_at: timestamp() },
  password: demoPassword,
})
accounts.set(authDemoAccount.user.id, authDemoAccount)
export function mockAccount(request: Request) {
  const header = request.headers.get("authorization")
  const token = header?.startsWith("Bearer ") ? tokens.get(header.slice(7)) : undefined
  return token && token.accessExpiresAt > Date.now() ? accounts.get(token.userId) : undefined
}

export function otpSent(phone: string) {
  return HttpResponse.json<OtpSentResponse>(
    { phone, expires_at: new Date(Date.now() + 5 * 60_000).toISOString(), delivery_mode: phone === MOCK_WHATSAPP_PHONE ? "whatsapp" : "mock" },
    { status: 202 },
  )
}

function issue(user: Schemas["User"], status = 200) {
  const access_token = crypto.randomUUID()
  const refresh_token = crypto.randomUUID()
  tokens.set(access_token, { userId: user.id, refreshToken: refresh_token, accessExpiresAt: Date.now() + 15 * 60_000 })
  return HttpResponse.json<Schemas["AuthResponse"]>({ access_token, refresh_token, token_type: "Bearer", user }, { status })
}

export const invalidCode = () => mockError(400, "INVALID_OTP", "رمز التحقق غير صحيح أو منتهي الصلاحية.")
const phoneUsed = () => mockError(409, "CONFLICT", "رقم الهاتف مستخدم.")
const rateLimited = () => HttpResponse.json<Schemas["ErrorResponse"]>({
  error: { code: "TOO_MANY_REQUESTS", message: "محاولات كثيرة. حاول مرة أخرى بعد قليل." },
}, { status: 429, headers: { "Retry-After": "30" } })
const isOtp = (code: string) => /^\d{6}$/.test(code)

export const authHandlers = [
  http.post<PathParams, Schemas["RegisterRequest"]>("/api/v1/auth/register", async ({ request }) => {
    await delay(500)
    const body = await request.json()
    if (body.phone === MOCK_RATE_LIMITED_PHONE) return rateLimited()
    if ([...accounts.values()].some(({ user }) => user.phone === body.phone)) return phoneUsed()
    if (!body.first_name?.trim()) return mockError(422, "VALIDATION_ERROR", "الاسم الأول مطلوب.", "first_name")
    if (!body.last_name?.trim()) return mockError(422, "VALIDATION_ERROR", "الكنية مطلوبة.", "last_name")
    if (!body.phone || body.phone.length < 6) return mockError(422, "VALIDATION_ERROR", "رقم الهاتف غير صالح.", "phone")
    if (!body.password || body.password.length < 8) return mockError(422, "VALIDATION_ERROR", "كلمة المرور 8 أحرف على الأقل.", "password")
    if (body.password !== body.confirm_password) return mockError(422, "VALIDATION_ERROR", "كلمتا المرور غير متطابقتين.", "confirm_password")
    if (body.accept_terms !== true) return mockError(422, "VALIDATION_ERROR", "يجب الموافقة على الشروط.", "accept_terms")
    registrations.set(body.phone, body)
    return otpSent(body.phone)
  }),
  http.post<PathParams, Schemas["OtpVerifyRequest"]>("/api/v1/auth/register/verify-otp", async ({ request }) => {
    await delay(500)
    const { phone, code } = await request.json()
    if (phone === MOCK_RATE_LIMITED_PHONE) return rateLimited()
    if (!isOtp(code)) return mockError(422, "VALIDATION_ERROR", "الرمز 6 أرقام.", "code")
    const registration = registrations.get(phone)
    if (!registration || code !== mockOtp) return invalidCode()
    const id = nextId()
    const user: Schemas["User"] = { id, role: "customer", phone, first_name: registration.first_name, last_name: registration.last_name, status: "active", created_at: timestamp(), updated_at: timestamp() }
    registrations.delete(phone)
    accounts.set(id, { user, password: registration.password })
    return issue(user, 201)
  }),
  http.post<PathParams, Schemas["LoginRequest"]>("/api/v1/auth/login", async ({ request }) => {
    await delay(500)
    const { phone, password } = await request.json()
    if (phone === MOCK_RATE_LIMITED_PHONE) return rateLimited()
    if (!phone) return mockError(422, "VALIDATION_ERROR", "رقم الهاتف مطلوب.", "phone")
    if (!password) return mockError(422, "VALIDATION_ERROR", "كلمة المرور مطلوبة.", "password")
    const account = [...accounts.values()].find((entry) => entry.user.phone === phone && entry.password === password)
    return account ? issue(account.user) : mockError(401, "INVALID_CREDENTIALS", "رقم الهاتف أو كلمة المرور غير صحيح.")
  }),
  http.post<PathParams, Schemas["RefreshTokenRequest"]>("/api/v1/auth/refresh", async ({ request }) => {
    const { refresh_token } = await request.json()
    const token = [...tokens.values()].find((token) => refresh_token && token.refreshToken === refresh_token)
    if (!token) return unauthorized()
    const account = accounts.get(token.userId)
    if (!account) return unauthorized()
    token.refreshToken = undefined
    return issue(account.user)
  }),
  http.post<PathParams, Schemas["RefreshTokenRequest"]>("/api/v1/auth/logout", async ({ request }) => {
    const account = mockAccount(request)
    if (!account) return unauthorized()
    const { refresh_token } = await request.json()
    for (const token of tokens.values()) {
      if (token.userId === account.user.id && token.refreshToken === refresh_token) token.refreshToken = undefined
    }
    return new HttpResponse(null, { status: 204 })
  }),
  http.post<PathParams, Schemas["PhoneRequest"]>("/api/v1/auth/password/forgot", async ({ request }) => {
    await delay(500)
    const { phone } = await request.json()
    if (phone === MOCK_RATE_LIMITED_PHONE) return rateLimited()
    if (!phone || phone.length < 6) return mockError(422, "VALIDATION_ERROR", "رقم الهاتف غير صالح.", "phone")
    resetRequested.add(phone)
    return otpSent(phone)
  }),
  http.post<PathParams, Schemas["OtpVerifyRequest"]>("/api/v1/auth/password/verify-otp", async ({ request }) => {
    await delay(500)
    const { phone, code } = await request.json()
    if (phone === MOCK_RATE_LIMITED_PHONE) return rateLimited()
    if (!isOtp(code)) return mockError(422, "VALIDATION_ERROR", "الرمز 6 أرقام.", "code")
    const account = [...accounts.values()].find(({ user }) => user.phone === phone)
    if (!account || !resetRequested.has(phone) || code !== mockOtp) return invalidCode()
    resetRequested.delete(phone)
    const reset_token = crypto.randomUUID()
    resetTokens.set(reset_token, account.user.id)
    return HttpResponse.json<Schemas["ResetTokenResponse"]>({ reset_token })
  }),
  http.post<PathParams, Schemas["ResetPasswordRequest"]>("/api/v1/auth/password/reset", async ({ request }) => {
    await delay(500)
    const { reset_token, password, confirm_password } = await request.json()
    const target = resetTokens.get(reset_token)
    const account = target ? accounts.get(target) : undefined
    if (!password || password.length < 8 || password !== confirm_password) return mockError(422, "VALIDATION_ERROR", "بيانات استعادة كلمة المرور غير صالحة.", "password")
    if (!account) return mockError(400, "BAD_REQUEST", "رمز إعادة تعيين كلمة المرور غير صالح.")
    resetTokens.delete(reset_token)
    account.password = password
    return new HttpResponse(null, { status: 204 })
  }),
]
