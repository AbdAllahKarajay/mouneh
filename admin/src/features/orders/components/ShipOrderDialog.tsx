/**
 * @component ShipOrderDialog
 * @feature orders
 * @purpose ADM-23: register a shipment (shipping company + tracking number) to move a
 *          shipping order to `shipped` (plan §10.6).
 * @props open, onOpenChange, onSubmit({ shipping_company_id, tracking_number }).
 * @data Active companies from ordersLookupsApi (shipping companies contract).
 * @rules Both fields are required; the Backend validates and performs the transition.
 *        Closes only after success; shows the API error otherwise.
 * @uses Dialog, SelectField, TextField, Button, Spinner, useApiQuery
 * @used-by OrderActionsBar
 */
import { useCallback, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { ordersLookupsApi } from "@/features/orders/api/orders-lookups.api"
import { ordersLabels } from "@/features/orders/labels"
import type { ShipOrderRequest } from "@/features/orders/types/order-api.types"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { toApiError } from "@/shared/lib/api/api-error"

const a = ordersLabels.actions

export function ShipOrderDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (body: ShipOrderRequest) => Promise<void>
}) {
  const [isPending, setIsPending] = useState(false)

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{a.shipTitle}</DialogTitle>
          <DialogDescription>{a.shipDescription}</DialogDescription>
        </DialogHeader>
        {open && (
          <ShipForm
            isPending={isPending}
            setIsPending={setIsPending}
            onCancel={() => onOpenChange(false)}
            onSubmit={async (body) => {
              await onSubmit(body)
              onOpenChange(false)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ShipForm({
  isPending,
  setIsPending,
  onCancel,
  onSubmit,
}: {
  isPending: boolean
  setIsPending: (pending: boolean) => void
  onCancel: () => void
  onSubmit: (body: ShipOrderRequest) => Promise<void>
}) {
  const fetcher = useCallback((signal: AbortSignal) => ordersLookupsApi.activeShippingCompanies(signal), [])
  const companies = useApiQuery("shipping-companies:active", fetcher)
  const [companyId, setCompanyId] = useState<string | undefined>()
  const [tracking, setTracking] = useState("")
  const [errors, setErrors] = useState<{ company?: string; tracking?: string }>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  const options = (companies.data?.items ?? [])
    .filter((company) => company.active)
    .map((company) => ({ value: company.id, label: company.name }))

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trackingNumber = tracking.trim()
    const nextErrors = {
      company: companyId ? undefined : a.companyRequired,
      tracking: trackingNumber ? undefined : a.trackingRequired,
    }
    setErrors(nextErrors)
    if (!companyId || !trackingNumber) return
    setSubmitError(null)
    setIsPending(true)
    try {
      await onSubmit({ shipping_company_id: companyId, tracking_number: trackingNumber })
    } catch (error) {
      setSubmitError(toApiError(error).message)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {companies.isLoading ? (
        <LoadingState className="min-h-20" />
      ) : companies.error ? (
        <p role="alert" className="text-sm text-destructive">
          {a.companiesError} {companies.error.message}
        </p>
      ) : options.length === 0 ? (
        <p className="text-sm text-muted-foreground">{a.noCompanies}</p>
      ) : (
        <SelectField
          label={a.shippingCompany}
          required
          options={options}
          value={companyId}
          onValueChange={setCompanyId}
          error={errors.company}
          disabled={isPending}
        />
      )}
      <TextField
        label={a.trackingNumber}
        required
        dir="ltr"
        value={tracking}
        error={errors.tracking}
        disabled={isPending}
        onChange={(event) => setTracking(event.target.value)}
      />
      {submitError && (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {submitError}
        </p>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>
          {a.cancelDialog}
        </Button>
        <Button type="submit" disabled={isPending || options.length === 0}>
          {isPending && <Spinner />}
          {a.save}
        </Button>
      </DialogFooter>
    </form>
  )
}
