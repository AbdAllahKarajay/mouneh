/**
 * @page CommissionPage
 * @feature super-admin/commission
 * @purpose ADM-35: show the current commission rate (last updated / by whom) and update it
 *          with validation and a confirmation dialog.
 * @data commissionApi (PROPOSED, Contract 6). Values from the Backend only.
 * @rules No entitlement calculation here (Part A reports). Rate validated 0–100, ≤ 2 decimals.
 * @uses SettingsLoader, SettingsCard, NumberField, ConfirmDialog, DescriptionList
 * @used-by part-b-routes.tsx (/admin/commission)
 * @spec concept.md §12 · IMPLEMENTATION_PLAN §12.5
 */
import { PercentIcon } from "lucide-react"
import { useCallback, useState } from "react"

import {
  COMMISSION_LIMITS,
  commissionApi,
  commissionLabels as L,
  type CommissionSettings,
} from "@/features/super-admin/commission/commission"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { SettingsCard } from "@/shared/components/settings-card/SettingsCard"
import { SettingsLoader } from "@/shared/components/settings-card/SettingsLoader"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { displayValue, formatDateTime } from "@/shared/lib/format/date"
import { formatAmount } from "@/shared/lib/format/number"

function parseRate(text: string): number | null {
  const value = Number(text)
  const decimals = text.includes(".") ? text.split(".")[1].length : 0
  if (text.trim() === "" || Number.isNaN(value)) return null
  if (value < COMMISSION_LIMITS.min || value > COMMISSION_LIMITS.max || decimals > COMMISSION_LIMITS.decimals) {
    return null
  }
  return value
}

function CommissionForm({ initial, onSaved }: { initial: CommissionSettings; onSaved: () => void }) {
  const [text, setText] = useState(String(initial.rate))
  const [error, setError] = useState<string | undefined>()
  const [confirmRate, setConfirmRate] = useState<number | null>(null)
  const dirty = text.trim() !== String(initial.rate)

  return (
    <>
      <SettingsCard
        title={L.title}
        description={L.description}
        icon={PercentIcon}
        dirty={dirty}
        saveLabel={L.save}
        onReset={() => {
          setText(String(initial.rate))
          setError(undefined)
        }}
        onSave={() => {
          const rate = parseRate(text.trim())
          if (rate === null) {
            setError(L.invalid)
            return false
          }
          setError(undefined)
          setConfirmRate(rate)
          return false // saving happens after confirmation
        }}
      >
        <DescriptionList
          columns={2}
          items={[
            { label: L.current, value: <span dir="ltr">{formatAmount(initial.rate)}%</span> },
            { label: L.lastUpdated, value: formatDateTime(initial.updated_at) },
            { label: L.updatedBy, value: displayValue(initial.updated_by_name) },
          ]}
        />
        <NumberField
          label={L.newRate}
          required
          min={COMMISSION_LIMITS.min}
          max={COMMISSION_LIMITS.max}
          step="0.01"
          className="text-end sm:w-40"
          value={text}
          error={error}
          onChange={(e) => setText(e.target.value)}
        />
      </SettingsCard>
      <ConfirmDialog
        open={confirmRate !== null}
        onOpenChange={(open) => !open && setConfirmRate(null)}
        title={L.confirmTitle}
        description={
          confirmRate !== null ? L.confirmDescription(formatAmount(initial.rate), formatAmount(confirmRate)) : undefined
        }
        confirmLabel={L.confirm}
        onConfirm={async () => {
          if (confirmRate === null) return
          await commissionApi.update(confirmRate)
          onSaved()
        }}
      />
    </>
  )
}

export function CommissionPage() {
  const fetcher = useCallback((signal: AbortSignal) => commissionApi.get(signal), [])
  const query = useApiQuery("settings:commission", fetcher, { keepPreviousData: true })

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6 lg:max-w-3xl">
      <SettingsLoader query={query}>
        {(data) => <CommissionForm key={JSON.stringify(data)} initial={data} onSaved={query.refetch} />}
      </SettingsLoader>
    </div>
  )
}
