/**
 * @page SystemSettingsPage
 * @feature super-admin/system-settings
 * @purpose ADM-33: edit general settings (platform name, language, currency) with Save/Cancel
 *          and validation.
 * @data systemSettingsApi (PROPOSED). The form starts from the Backend values only.
 * @rules Super Admin only. Nothing is saved locally; after saving the page reloads from the Backend.
 * @uses SettingsLoader, SettingsCard, TextField, SelectField, useApiQuery
 * @used-by part-b-routes.tsx (/admin/settings/system)
 * @spec concept.md §12 · IMPLEMENTATION_PLAN §12.3
 */
import { SettingsIcon } from "lucide-react"
import { useCallback, useState } from "react"

import {
  systemSettingsApi,
  systemSettingsLabels as L,
  type SystemSettings,
} from "@/features/super-admin/system-settings/system-settings"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { SettingsCard } from "@/shared/components/settings-card/SettingsCard"
import { SettingsLoader } from "@/shared/components/settings-card/SettingsLoader"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

function SystemSettingsForm({ initial, onSaved }: { initial: SystemSettings; onSaved: () => void }) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<Partial<Record<keyof SystemSettings, string>>>({})
  const dirty =
    values.platform_name !== initial.platform_name ||
    values.language !== initial.language ||
    values.currency !== initial.currency

  const languageOptions = Object.entries(L.languages).map(([value, label]) => ({ value, label }))
  if (initial.language && !L.languages[initial.language]) {
    languageOptions.push({ value: initial.language, label: initial.language })
  }

  return (
    <SettingsCard
      title={L.title}
      description={L.description}
      icon={SettingsIcon}
      dirty={dirty}
      onReset={() => {
        setValues(initial)
        setErrors({})
      }}
      onSave={async () => {
        const next = {
          platform_name: values.platform_name.trim(),
          language: values.language,
          currency: values.currency.trim().toUpperCase(),
        }
        const nextErrors = {
          platform_name: next.platform_name ? undefined : L.nameRequired,
          language: next.language ? undefined : L.languageRequired,
          currency: /^[A-Z]{3}$/.test(next.currency) ? undefined : L.currencyInvalid,
        }
        setErrors(nextErrors)
        if (nextErrors.platform_name || nextErrors.language || nextErrors.currency) return false
        await systemSettingsApi.update(next)
        onSaved()
      }}
    >
      <TextField
        label={L.platformName}
        required
        value={values.platform_name}
        error={errors.platform_name}
        onChange={(e) => setValues((v) => ({ ...v, platform_name: e.target.value }))}
      />
      <SelectField
        label={L.language}
        required
        options={languageOptions}
        value={values.language || undefined}
        error={errors.language}
        onValueChange={(language) => setValues((v) => ({ ...v, language }))}
      />
      <TextField
        label={L.currency}
        required
        dir="ltr"
        maxLength={3}
        className="uppercase sm:w-32"
        description={L.currencyHint}
        value={values.currency}
        error={errors.currency}
        onChange={(e) => setValues((v) => ({ ...v, currency: e.target.value }))}
      />
    </SettingsCard>
  )
}

export function SystemSettingsPage() {
  const fetcher = useCallback((signal: AbortSignal) => systemSettingsApi.get(signal), [])
  const query = useApiQuery("settings:system", fetcher, { keepPreviousData: true })

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6 lg:max-w-3xl">
      <SettingsLoader query={query}>
        {(data) => <SystemSettingsForm key={JSON.stringify(data)} initial={data} onSaved={query.refetch} />}
      </SettingsLoader>
    </div>
  )
}
