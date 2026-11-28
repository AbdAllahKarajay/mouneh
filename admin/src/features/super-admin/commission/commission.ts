/**
 * @module commission (types + API + labels)
 * @feature super-admin/commission
 * @purpose Platform commission rate contract (concept §12, Contract 6).
 * @rules PROPOSED (docs/api-contracts/super-admin.md, §15 Q17). The rate is a percentage
 *        stored by the Backend; Part A reads it for the grandma entitlements report.
 *        This feature never calculates entitlements.
 * @uses apiRequest
 * @preview TODO: Replace with real API integration — while VITE_PREVIEW_DATA is on (dev only)
 *          the preview source in src/preview/ is used instead (src/preview/README.md).
 * @used-by CommissionPage
 */
import { commissionPreviewApi } from "@/preview/sources/super-admin.preview"
import { PREVIEW_DATA_ENABLED } from "@/preview/preview-mode"
import { apiRequest } from "@/shared/lib/api/api-client"
import type { ISODateTime } from "@/shared/types/common"

export type CommissionSettings = {
  /** Percentage, e.g. 12.5 = 12.5% */
  rate: number
  updated_at: ISODateTime | null
  updated_by_name: string | null
}

/** PROPOSED path — change here only. */
export const COMMISSION_ENDPOINT = "/admin/commission"

const commissionHttpApi = {
  get(signal?: AbortSignal) {
    return apiRequest<CommissionSettings>({ method: "GET", url: COMMISSION_ENDPOINT, signal })
  },
  update(rate: number) {
    return apiRequest<CommissionSettings>({ method: "PUT", url: COMMISSION_ENDPOINT, data: { rate } })
  },
}

export type CommissionApi = typeof commissionHttpApi

// TODO: Replace with real API integration — the preview branch is dev-only (src/preview/).
export const commissionApi: CommissionApi = PREVIEW_DATA_ENABLED ? commissionPreviewApi : commissionHttpApi

/** PROVISIONAL validation (§15 Q17): 0–100 with up to 2 decimals. */
export const COMMISSION_LIMITS = { min: 0, max: 100, decimals: 2 } as const

export const commissionLabels = {
  title: "نسبة العمولة",
  description: "نسبة المنصة من قيمة الطلبات. تُستخدم في تقرير مستحقات الجدّات (عند Part A)، ولا تُحسب المستحقات هنا.",
  current: "النسبة الحالية",
  lastUpdated: "آخر تحديث",
  updatedBy: "بواسطة",
  newRate: "النسبة الجديدة (%)",
  invalid: `أدخل نسبة من ${COMMISSION_LIMITS.min} إلى ${COMMISSION_LIMITS.max} بحد أقصى منزلتين عشريتين.`,
  save: "تحديث النسبة",
  confirmTitle: "تأكيد تغيير نسبة العمولة؟",
  confirmDescription: (from: string, to: string) =>
    `ستتغير النسبة من ${from}% إلى ${to}%. يطبّق الخادم النسبة الجديدة وفق سياسته.`,
  confirm: "تأكيد التغيير",
} as const
