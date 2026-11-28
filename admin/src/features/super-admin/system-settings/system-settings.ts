/**
 * @module system-settings (types + API + labels)
 * @feature super-admin/system-settings
 * @purpose System settings contract: platform name, language, currency (concept §12).
 * @rules PROPOSED (docs/api-contracts/super-admin.md). One currency for all prices and fees.
 *        Language options are provisional until the Backend lists supported languages.
 *        No CMS or other settings (plan §12.3).
 * @uses apiRequest
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
 * @used-by SystemSettingsPage
 */
import { systemSettingsPreviewApi } from "@/preview/sources/super-admin.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"

export type SystemSettings = {
  platform_name: string
  /** e.g. "ar" */
  language: string
  /** ISO 4217 code, e.g. "JOD" */
  currency: string
}

/** PROPOSED path — change here only. */
export const SYSTEM_SETTINGS_ENDPOINT = "/admin/settings/system"

const systemSettingsHttpApi = {
  get(signal?: AbortSignal) {
    return apiRequest<SystemSettings>({ method: "GET", url: SYSTEM_SETTINGS_ENDPOINT, signal })
  },
  update(body: SystemSettings) {
    return apiRequest<SystemSettings>({ method: "PUT", url: SYSTEM_SETTINGS_ENDPOINT, data: body })
  },
}

export type SystemSettingsApi = typeof systemSettingsHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const systemSettingsApi: SystemSettingsApi = PREVIEW_DATA_ENABLED ? systemSettingsPreviewApi : systemSettingsHttpApi

export const systemSettingsLabels = {
  title: "الإعدادات العامة",
  description: "اسم المنصة واللغة والعملة. العملة واحدة لكل الأسعار والرسوم.",
  platformName: "اسم المنصة",
  language: "اللغة",
  currency: "العملة",
  currencyHint: "رمز العملة الدولي من 3 أحرف، مثل JOD أو SAR.",
  languages: { ar: "العربية", en: "English" } as Record<string, string>,
  nameRequired: "أدخل اسم المنصة.",
  currencyInvalid: "أدخل رمز عملة صحيحاً من 3 أحرف إنجليزية.",
  languageRequired: "اختر اللغة.",
} as const
