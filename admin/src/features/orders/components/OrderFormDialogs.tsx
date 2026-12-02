/**
 * @component ShipmentDialog, DeliveryNoteDialog, RefundDialog
 * @feature orders
 * @purpose Small forms for the order actions that need input:
 *          - shipment: tracking number (required) + shipping company (free text) — PUT /shipment;
 *          - delivery note: the delivery-responsible note (optional, 500 chars) — PATCH order;
 *          - refund: amount (> 0) + reason (required) — POST /refunds.
 * @props order (current values), onClose, onSubmit (runs the mutation; throws ApiError on failure).
 * @rules - Client checks mirror the Swagger limits only; the Backend validates (422) and decides
 *          the rules (409, e.g. refund above the paid amount).
 *        - Mounted only while open (FormDialog), so each opening starts fresh.
 * @uses FormDialog, TextField, NumberField, TextareaField
 * @used-by OrderActionsBar
 */
import { useState } from "react"

import { ordersLabels } from "@/features/orders/labels"
import type { RefundRequest, ShipmentRequest } from "@/features/orders/types/order-api.types"
import type { OrderDetails } from "@/features/orders/types/order.types"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { formatAmount } from "@/shared/lib/format/number"

const a = ordersLabels.actions

type DialogProps<TBody> = {
  order: OrderDetails
  onClose: () => void
  onSubmit: (body: TBody) => Promise<void>
}

export function ShipmentDialog({ order, onClose, onSubmit }: DialogProps<ShipmentRequest>) {
  const [tracking, setTracking] = useState(order.shipping?.tracking_number ?? "")
  const [company, setCompany] = useState(order.shipping?.shipping_company_name ?? "")
  const [error, setError] = useState<string>()

  return (
    <FormDialog
      title={a.shipmentTitle}
      description={a.shipmentDescription}
      onClose={onClose}
      onSubmit={async () => {
        const trackingNumber = tracking.trim()
        if (!trackingNumber) {
          setError(a.trackingRequired)
          return false
        }
        await onSubmit({ tracking_number: trackingNumber, shipping_company_name: company.trim() || null })
      }}
    >
      <TextField
        label={a.trackingNumber}
        apiField="tracking_number"
        required
        dir="ltr"
        maxLength={100}
        value={tracking}
        error={error}
        onChange={(event) => {
          setTracking(event.target.value)
          setError(undefined)
        }}
      />
      <TextField
        label={a.shippingCompany}
        apiField="shipping_company_name"
        maxLength={100}
        value={company}
        onChange={(event) => setCompany(event.target.value)}
      />
    </FormDialog>
  )
}

export function DeliveryNoteDialog({ order, onClose, onSubmit }: DialogProps<string | null>) {
  const [note, setNote] = useState(order.delivery_responsible_note ?? "")

  return (
    <FormDialog
      title={a.deliveryNoteTitle}
      description={a.deliveryNoteDescription}
      onClose={onClose}
      onSubmit={() => onSubmit(note.trim() || null)}
    >
      <TextareaField
        label={a.deliveryNote}
        apiField="delivery_responsible_note"
        maxLength={500}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
    </FormDialog>
  )
}

export function RefundDialog({ order, onClose, onSubmit }: DialogProps<RefundRequest>) {
  const [amount, setAmount] = useState("")
  const [reason, setReason] = useState("")
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({})

  return (
    <FormDialog
      title={a.refundTitle}
      description={a.refundDescription(formatAmount(order.total_amount))}
      submitLabel={a.refund}
      onClose={onClose}
      onSubmit={async () => {
        const value = Number(amount)
        const trimmedReason = reason.trim()
        const next = {
          amount: Number.isFinite(value) && value > 0 && Math.abs(Math.round(value * 100) - value * 100) < 1e-6 ? undefined : a.amountInvalid,
          reason: trimmedReason ? undefined : a.refundReasonRequired,
        }
        setErrors(next)
        if (next.amount || next.reason) return false
        await onSubmit({ amount: value, reason: trimmedReason })
      }}
    >
      <NumberField
        label={a.refundAmount}
        apiField="amount"
        required
        min={0.01}
        step={0.01}
        value={amount}
        error={errors.amount}
        onChange={(event) => setAmount(event.target.value)}
      />
      <TextareaField
        label={a.refundReason}
        apiField="reason"
        required
        maxLength={1000}
        value={reason}
        error={errors.reason}
        onChange={(event) => setReason(event.target.value)}
      />
    </FormDialog>
  )
}
