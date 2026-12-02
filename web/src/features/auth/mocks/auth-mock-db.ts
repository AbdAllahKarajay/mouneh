/**
 * @module features/auth/mocks/auth-mock-db
 * @purpose In-memory users, pending registrations and tokens for the auth MSW handlers (dev only).
 * @rules Seed/test values for local development only — not real accounts:
 *        - Existing customer: phone +963996887994 / password "password123"
 *        - Every OTP code in the mock is "123456"
 *        - Phone +963900000429 always answers 429 (rate-limit testing)
 * @used-by features/auth/mocks/handlers
 */
import type { User } from "@/shared/types/api"

export const MOCK_OTP_CODE = "123456"
export const MOCK_RATE_LIMITED_PHONE = "+963900000429"

type MockAccount = { user: User; password: string }
type PendingRegistration = { firstName: string; lastName: string; password: string }

const now = () => new Date().toISOString()

let nextId = 2
const accounts = new Map<string, MockAccount>([
  [
    "+963996887994",
    {
      password: "password123",
      user: {
        id: "1",
        role: "customer",
        first_name: "هبة",
        last_name: "داود",
        phone: "+963996887994",
        status: "active",
        created_at: "2026-11-01T10:00:00Z",
        updated_at: "2026-11-01T10:00:00Z",
      },
    },
  ],
])
const pendingRegistrations = new Map<string, PendingRegistration>()
const resetTokens = new Map<string, string>()
const refreshTokens = new Map<string, string>()

export const authMockDb = {
  findAccount: (phone: string) => accounts.get(phone),

  createAccount(phone: string, reg: PendingRegistration): User {
    const user: User = {
      id: String(nextId++),
      role: "customer",
      first_name: reg.firstName,
      last_name: reg.lastName,
      phone,
      status: "active",
      created_at: now(),
      updated_at: now(),
    }
    accounts.set(phone, { user, password: reg.password })
    return user
  },

  setPassword(phone: string, password: string) {
    const account = accounts.get(phone)
    if (account) account.password = password
  },

  savePending: (phone: string, reg: PendingRegistration) => pendingRegistrations.set(phone, reg),
  takePending(phone: string) {
    const reg = pendingRegistrations.get(phone)
    pendingRegistrations.delete(phone)
    return reg
  },
  hasPending: (phone: string) => pendingRegistrations.has(phone),

  issueResetToken(phone: string) {
    const token = `reset-${crypto.randomUUID()}`
    resetTokens.set(token, phone)
    return token
  },
  takeResetToken(token: string) {
    const phone = resetTokens.get(token)
    resetTokens.delete(token)
    return phone
  },

  issueTokens(user: User) {
    const refresh = `refresh-${crypto.randomUUID()}`
    refreshTokens.set(refresh, user.phone)
    return { access_token: `access-${user.id}-${Date.now()}`, refresh_token: refresh, token_type: "Bearer" as const, user }
  },
  rotate(refresh: string) {
    const phone = refreshTokens.get(refresh)
    refreshTokens.delete(refresh)
    const account = phone ? accounts.get(phone) : undefined
    return account ? authMockDb.issueTokens(account.user) : null
  },
  revoke: (refresh: string) => refreshTokens.delete(refresh),
  userFromAccessToken(token: string | null) {
    const id = token?.match(/^Bearer access-(\d+)-/)?.[1]
    for (const { user } of accounts.values()) if (user.id === id) return user
    return null
  },
}
