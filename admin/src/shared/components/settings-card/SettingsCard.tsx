/**
 * @component SettingsCard
 * @feature shared
 * @purpose Card for a settings form: title, description, fields, Save / Reset, inline
 *          success and API error messages.
 * @props title, description, icon, dirty, onSave, onReset, children, saveLabel.
 * @rules Saves only through `onSave` (feature API); never assumes success.
 *        Save is disabled until something changed.
 * @uses Card, Button, Spinner
 * @used-by SystemSettingsPage, PaymentSettingsPage, CommissionPage
 */
import type { LucideIcon } from "lucide-react"
import { CheckIcon } from "lucide-react"
import { useState, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { toApiError } from "@/shared/lib/api/api-error"
import { sharedLabels } from "@/shared/labels"

type SettingsCardProps = {
  title: string
  description?: string
  icon: LucideIcon
  dirty: boolean
  /** Return false to stay without saving (e.g. validation failed). */
  onSave: () => Promise<boolean | void> | boolean | void
  onReset: () => void
  children: ReactNode
  saveLabel?: string
}

export function SettingsCard({
  title,
  description,
  icon: Icon,
  dirty,
  onSave,
  onReset,
  children,
  saveLabel = sharedLabels.form.save,
}: SettingsCardProps) {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSaved(false)
    setIsPending(true)
    try {
      const result = await onSave()
      if (result !== false) setSaved(true)
    } catch (saveError) {
      setError(toApiError(saveError).message)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Icon className="size-4 text-primary" aria-hidden="true" />
            {title}
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <fieldset disabled={isPending} className="flex flex-col gap-4">
            {children}
          </fieldset>
        </CardContent>
        <CardFooter className="flex flex-wrap items-center gap-3 border-t">
          <Button type="submit" disabled={!dirty || isPending}>
            {isPending && <Spinner />}
            {saveLabel}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!dirty || isPending}
            onClick={() => {
              setError(null)
              setSaved(false)
              onReset()
            }}
          >
            {sharedLabels.form.reset}
          </Button>
          {saved && !dirty && (
            <span role="status" className="inline-flex items-center gap-1 text-sm text-success">
              <CheckIcon className="size-4" />
              {sharedLabels.form.saved}
            </span>
          )}
          {error && (
            <p role="alert" className="w-full rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </CardFooter>
      </form>
    </Card>
  )
}
