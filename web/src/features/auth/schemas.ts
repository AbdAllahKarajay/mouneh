/**
 * @module features/auth/schemas
 * @purpose Client-side validation of the auth forms, mirroring the Swagger limits (the server stays the source of truth).
 * @rules Names 1–100 · password 8–128 · confirm = password · phone 6–20 after normalization · OTP exactly 6 digits.
 * @spec swagger RegisterRequest, LoginRequest, OtpVerifyRequest
 */
import { z } from "zod"
import { AUTH_LABELS } from "./labels"
import { isValidPhone } from "./lib/phone"

const v = AUTH_LABELS.validation

const phone = z.string().trim().min(1, v.required).refine(isValidPhone, v.phoneInvalid)
const name = z.string().trim().min(1, v.required).max(100, v.tooLong)

export const loginSchema = z.object({
  phone,
  password: z.string().min(1, v.required),
})
export type LoginValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    first_name: name,
    last_name: name,
    phone,
    password: z.string().min(8, v.passwordMin).max(128, v.passwordMax),
    confirm_password: z.string().min(1, v.required),
  })
  .refine((d) => d.password === d.confirm_password, { path: ["confirm_password"], message: v.passwordMismatch })
export type RegisterValues = z.infer<typeof registerSchema>

export const phoneOnlySchema = z.object({ phone })
export type PhoneOnlyValues = z.infer<typeof phoneOnlySchema>

export const newPasswordSchema = z.object({
  password: z.string().min(8, v.passwordMin).max(128, v.passwordMax),
})
export type NewPasswordValues = z.infer<typeof newPasswordSchema>

export const otpSchema =z.object({ code: z.string().regex(/^\d{6}$/, v.otpLength) })
export type OtpValues = z.infer<typeof otpSchema>
