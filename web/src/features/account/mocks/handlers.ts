/**
 * @module features/account/mocks/handlers
 * @purpose MSW handlers for PATCH /me, phone change, password change, and PUT / DELETE on addresses (dev only).
 * @rules Uses the auth mock db; OTP is "123456"; a wrong current password answers 400. The address list itself lives in
 *        shared mock data so checkout and account see the same rows.
 * @used-by src/mocks/handlers.ts
 */
import { delay, http, HttpResponse } from "msw"
import { authMockDb, MOCK_OTP_CODE } from "@/features/auth/mocks/auth-mock-db"
import { mockAddresses } from "@/shared/address/mock-data"
import type { AddressInput, User } from "@/shared/types/api"

const API = "/api/v1"
const currentUser = (request: Request): User | null => authMockDb.userFromAccessToken(request.headers.get("Authorization"))
const error = (status: number, code: string, message: string) => HttpResponse.json({ error: { code, message } }, { status })
const unauthorized = () => error(401, "UNAUTHORIZED", "انتهت الجلسة. سجّل الدخول مجدداً.")

export const accountHandlers = [
  http.patch(`${API}/me`, async ({ request }) => {
    await delay(400)
    const user = currentUser(request)
    if (!user) return unauthorized()
    const body = (await request.json()) as Pick<User, "first_name" | "last_name">
    Object.assign(user, { first_name: body.first_name, last_name: body.last_name })
    return HttpResponse.json(user)
  }),
  http.post(`${API}/me/phone/change-request`, async ({ request }) => {
    await delay(400)
    if (!currentUser(request)) return unauthorized()
    const { phone } = (await request.json()) as { phone: string }
    if (authMockDb.findAccount(phone)) return error(409, "CONFLICT", "رقم الهاتف مستخدم.")
    return HttpResponse.json({ phone, expires_at: new Date(Date.now() + 5 * 60_000).toISOString() }, { status: 202 })
  }),
  http.post(`${API}/me/phone/verify-otp`, async ({ request }) => {
    await delay(400)
    const user = currentUser(request)
    if (!user) return unauthorized()
    const body = (await request.json()) as { phone: string; code: string }
    if (body.code !== MOCK_OTP_CODE) return error(400, "INVALID_OTP", "رمز التحقق غير صحيح.")
    user.phone = body.phone
    return HttpResponse.json(user)
  }),
  http.put(`${API}/me/password`, async ({ request }) => {
    await delay(400)
    const user = currentUser(request)
    if (!user) return unauthorized()
    const body = (await request.json()) as { current_password: string; password: string }
    const account = authMockDb.findAccount(user.phone)
    if (account && account.password !== body.current_password) return error(400, "BAD_REQUEST", "كلمة المرور الحالية غير صحيحة.")
    authMockDb.setPassword(user.phone, body.password)
    return new HttpResponse(null, { status: 204 })
  }),
  http.put<{ id: string }>(`${API}/me/addresses/:id`, async ({ request, params }) => {
    await delay(400)
    if (!currentUser(request)) return unauthorized()
    const address = mockAddresses.find((a) => a.id === params.id)
    if (!address) return error(404, "NOT_FOUND", "العنوان غير موجود.")
    const body = (await request.json()) as AddressInput
    if (body.is_default) mockAddresses.forEach((a) => (a.is_default = false))
    Object.assign(address, body, { updated_at: new Date().toISOString() })
    return HttpResponse.json(address)
  }),
  http.delete<{ id: string }>(`${API}/me/addresses/:id`, async ({ request, params }) => {
    await delay(400)
    if (!currentUser(request)) return unauthorized()
    const index = mockAddresses.findIndex((a) => a.id === params.id)
    if (index < 0) return error(404, "NOT_FOUND", "العنوان غير موجود.")
    mockAddresses.splice(index, 1)
    return new HttpResponse(null, { status: 204 })
  }),
]
