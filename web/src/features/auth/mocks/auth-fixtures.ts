import type { User } from "@/shared/types/api"

export const MOCK_OTP_CODE = "123456"
/** Codes to this number answer delivery_mode "whatsapp"; every other one answers "mock". */
export const MOCK_WHATSAPP_PHONE = "+963900000111"
export const MOCK_RATE_LIMITED_PHONE = "+963900000429"

// Keep this account separate from the catalog integration test account.
export const authDemoAccount: { user: User; password: string } = {
  password: "password123",
  user: {
    id: "2",
    role: "customer",
    first_name: "هبة",
    last_name: "داود",
    phone: "+963996887994",
    status: "active",
    created_at: "2026-11-01T10:00:00Z",
    updated_at: "2026-11-01T10:00:00Z",
  },
}
