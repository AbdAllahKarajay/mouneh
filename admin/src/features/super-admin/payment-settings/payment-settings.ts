/**
 * @module payment-settings (types + API + labels)
 * @feature super-admin/payment-settings
 * @purpose Payment settings contract: enabled payment methods and payment deadlines for
 *          shipping, event and subscription orders (concept §5, §12).
 * @rules PROPOSED (docs/api-contracts/super-admin.md, §15 Q18). Methods come from the Backend
 *        (no hardcoded list). Provider secrets are never returned or shown.
 *        No fake payment integration.
 * @uses apiRequest
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
 * @used-by PaymentSettingsPage
 */
import { paymentSettingsPreviewApi } from "@/preview/sources/super-admin.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"

export type PaymentMethodSetting = {
  key: string
  /** Arabic display name from the Backend. */
  label: string
  enabled: boolean
}

export type PaymentDeadlines = {
  shipping_hours: number
  event_hours: number
  subscription_hours: number
}

export type PaymentSettings = {
  methods: PaymentMethodSetting[]
  deadlines: PaymentDeadlines
}

const key = (value: string) => encodeURIComponent(value)

/** PROPOSED paths — change here only. */
export const PAYMENT_SETTINGS_ENDPOINTS = {
  settings: "/admin/settings/payment",
  method: (methodKey: string) => `/admin/settings/payment/methods/${key(methodKey)}`,
  deadlines: "/admin/settings/payment/deadlines",
} as const

const paymentSettingsHttpApi = {
  get(signal?: AbortSignal) {
    return apiRequest<PaymentSettings>({ method: "GET", url: PAYMENT_SETTINGS_ENDPOINTS.settings, signal })
  },
  setMethodEnabled(methodKey: string, enabled: boolean) {
    return apiRequest<PaymentMethodSetting>({
      method: "PATCH",
      url: PAYMENT_SETTINGS_ENDPOINTS.method(methodKey),
      data: { enabled },
    })
  },
  updateDeadlines(body: PaymentDeadlines) {
    return apiRequest<PaymentDeadlines>({ method: "PUT", url: PAYMENT_SETTINGS_ENDPOINTS.deadlines, data: body })
  },
}

export type PaymentSettingsApi = typeof paymentSettingsHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const paymentSettingsApi: PaymentSettingsApi = PREVIEW_DATA_ENABLED ? paymentSettingsPreviewApi : paymentSettingsHttpApi

export const DEADLINE_LIMITS = { min: 1, max: 720 } as const

export const paymentSettingsLabels = {
  methods: {
    title: "طرق الدفع",
    description: "تفعيل أو إيقاف طرق الدفع المتاحة للعملاء. الطرق نفسها يحددها الخادم.",
    empty: "لا توجد طرق دفع معرّفة في الخادم بعد.",
    enabled: "مفعّلة",
    disableTitle: (name: string) => `إيقاف «${name}»؟`,
    enableTitle: (name: string) => `تفعيل «${name}»؟`,
    disableDescription: "لن تظهر هذه الطريقة للعملاء في الطلبات الجديدة.",
    enableDescription: "ستظهر هذه الطريقة للعملاء في الطلبات الجديدة.",
    disable: "إيقاف",
    enable: "تفعيل",
  },
  deadlines: {
    title: "مهلة الدفع",
    description: "المدة المتاحة للعميل للدفع بعد موافقة الإدارة. عند انتهائها يلغي الخادم الطلب تلقائياً.",
    shipping: "طلبات الشحن (ساعات)",
    event: "طلبات المناسبات (ساعات)",
    subscription: "الاشتراكات (ساعات)",
    invalid: `أدخل عدداً صحيحاً من ${DEADLINE_LIMITS.min} إلى ${DEADLINE_LIMITS.max} ساعة.`,
  },
  provider: {
    title: "مزوّد الدفع",
    description: "إعدادات مزوّد الدفع الإلكتروني ومفاتيحه السرية تُدار في الخادم ولا تُعرض هنا.",
  },
} as const
