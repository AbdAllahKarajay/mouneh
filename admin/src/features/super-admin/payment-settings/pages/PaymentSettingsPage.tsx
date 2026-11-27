/**
 * @page PaymentSettingsPage
 * @feature super-admin/payment-settings
 * @purpose ADM-34: enable / disable payment methods and edit payment deadlines.
 * @data paymentSettingsApi (PROPOSED). Values come from the Backend only.
 * @rules - Enabling/disabling a method asks for confirmation and reloads from the Backend.
 *        - Deadlines are whole hours within limits (provisional, §15 Q18).
 *        - Payment provider secrets are never shown; no fake integration.
 * @uses SettingsLoader, SettingsCard, NumberField, Switch, ConfirmDialog, Card
 * @used-by part-b-routes.tsx (/admin/settings/payment)
 * @spec concept.md §5, §12 · IMPLEMENTATION_PLAN §12.4
 */
import { CreditCardIcon, KeyRoundIcon, TimerIcon } from "lucide-react"
import { useCallback, useState } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import {
  DEADLINE_LIMITS,
  paymentSettingsApi,
  paymentSettingsLabels as L,
  type PaymentDeadlines,
  type PaymentMethodSetting,
  type PaymentSettings,
} from "@/features/super-admin/payment-settings/payment-settings"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { SettingsCard } from "@/shared/components/settings-card/SettingsCard"
import { SettingsLoader } from "@/shared/components/settings-card/SettingsLoader"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { useApiQuery } from "@/shared/hooks/useApiQuery"

function MethodsCard({ methods, onChanged }: { methods: PaymentMethodSetting[]; onChanged: () => void }) {
  const [toggling, setToggling] = useState<PaymentMethodSetting | null>(null)
  const m = L.methods
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CreditCardIcon className="size-4 text-primary" aria-hidden="true" />
          {m.title}
        </CardTitle>
        <CardDescription>{m.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {methods.length === 0 ? (
          <p className="text-sm text-muted-foreground">{m.empty}</p>
        ) : (
          <ul className="divide-y">
            {methods.map((method) => (
              <li key={method.key} className="flex items-center gap-3 py-3">
                <span className="flex-1 font-medium">{method.label}</span>
                {method.enabled && <StatusBadge label={m.enabled} tone="success" />}
                <Switch
                  checked={method.enabled}
                  aria-label={method.label}
                  onCheckedChange={() => setToggling(method)}
                />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <ConfirmDialog
        open={toggling !== null}
        onOpenChange={(open) => !open && setToggling(null)}
        title={toggling ? (toggling.enabled ? m.disableTitle(toggling.label) : m.enableTitle(toggling.label)) : ""}
        description={toggling?.enabled ? m.disableDescription : m.enableDescription}
        confirmLabel={toggling?.enabled ? m.disable : m.enable}
        destructive={toggling?.enabled}
        onConfirm={async () => {
          if (!toggling) return
          await paymentSettingsApi.setMethodEnabled(toggling.key, !toggling.enabled)
          onChanged()
        }}
      />
    </Card>
  )
}

type DeadlineField = keyof PaymentDeadlines

function DeadlinesCard({ initial, onSaved }: { initial: PaymentDeadlines; onSaved: () => void }) {
  const d = L.deadlines
  const toText = (value: PaymentDeadlines) => ({
    shipping_hours: String(value.shipping_hours),
    event_hours: String(value.event_hours),
    subscription_hours: String(value.subscription_hours),
  })
  const [values, setValues] = useState(toText(initial))
  const [errors, setErrors] = useState<Partial<Record<DeadlineField, string>>>({})
  const initialText = toText(initial)
  const fields: { key: DeadlineField; label: string }[] = [
    { key: "shipping_hours", label: d.shipping },
    { key: "event_hours", label: d.event },
    { key: "subscription_hours", label: d.subscription },
  ]
  const dirty = fields.some(({ key }) => values[key] !== initialText[key])

  return (
    <SettingsCard
      title={d.title}
      description={d.description}
      icon={TimerIcon}
      dirty={dirty}
      onReset={() => {
        setValues(initialText)
        setErrors({})
      }}
      onSave={async () => {
        const parsed: Partial<PaymentDeadlines> = {}
        const nextErrors: Partial<Record<DeadlineField, string>> = {}
        for (const { key } of fields) {
          const value = Number(values[key])
          if (Number.isInteger(value) && value >= DEADLINE_LIMITS.min && value <= DEADLINE_LIMITS.max) {
            parsed[key] = value
          } else {
            nextErrors[key] = d.invalid
          }
        }
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) return false
        await paymentSettingsApi.updateDeadlines(parsed as PaymentDeadlines)
        onSaved()
      }}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {fields.map(({ key, label }) => (
          <NumberField
            key={key}
            label={label}
            required
            min={DEADLINE_LIMITS.min}
            max={DEADLINE_LIMITS.max}
            step={1}
            value={values[key]}
            error={errors[key]}
            onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
          />
        ))}
      </div>
    </SettingsCard>
  )
}

export function PaymentSettingsPage() {
  const fetcher = useCallback((signal: AbortSignal) => paymentSettingsApi.get(signal), [])
  const query = useApiQuery("settings:payment", fetcher, { keepPreviousData: true })

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6 lg:max-w-3xl">
      <SettingsLoader query={query}>
        {(data: PaymentSettings) => (
          <>
            <MethodsCard methods={data.methods} onChanged={query.refetch} />
            <DeadlinesCard key={JSON.stringify(data.deadlines)} initial={data.deadlines} onSaved={query.refetch} />
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <KeyRoundIcon className="size-4 text-primary" aria-hidden="true" />
                  {L.provider.title}
                </CardTitle>
                <CardDescription>{L.provider.description}</CardDescription>
              </CardHeader>
            </Card>
          </>
        )}
      </SettingsLoader>
    </div>
  )
}
