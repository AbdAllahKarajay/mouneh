/**
 * @component OrderActionsBar
 * @feature orders
 * @purpose Shows only the actions valid for the order and runs them with confirmation:
 *          approve, reject (reason required), advance to the next status, cancel (reason
 *          required), shipment, mark cash paid, delivery note, refund.
 * @props order (from the Backend), onChanged (reload the order after a success).
 * @data Options from status-flow.getOrderActions; mutations through useOrderActions → ordersApi.
 * @rules - No free status dropdown; one explicit next step only.
 *        - Permissions (Swagger x-required-permission): approve/reject → orders.accept_reject;
 *          advance → orders.update_status; cancel → orders.cancel; shipment, cash paid,
 *          delivery note, refund → orders.manage_payment_shipping. The Backend enforces them too.
 * @uses ConfirmDialog, ShipmentDialog, DeliveryNoteDialog, RefundDialog, Button, usePermission
 * @used-by OrderDetailsPage
 * @spec concept.md §15 (إجراءات الإدارة), §16
 */
import {
  ArrowLeftIcon,
  BanIcon,
  BanknoteIcon,
  CheckIcon,
  NotebookPenIcon,
  PlaneTakeoffIcon,
  Undo2Icon,
  XIcon,
  ZapIcon,
} from "lucide-react"
import { useState } from "react"

import { PERMISSIONS, type PermissionKey } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DeliveryNoteDialog, RefundDialog, ShipmentDialog } from "@/features/orders/components/OrderFormDialogs"
import { useOrderActions } from "@/features/orders/hooks/useOrderActions"
import { orderStatusLabels, ordersLabels } from "@/features/orders/labels"
import { getOrderActions, isAwaitingPayment, type OrderActionOption } from "@/features/orders/lib/status-flow"
import type { AdvanceStatus } from "@/features/orders/types/order-api.types"
import type { OrderDetails } from "@/features/orders/types/order.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { usePermission } from "@/shared/hooks/usePermission"

const a = ordersLabels.actions

const REQUIRED_PERMISSION: Record<OrderActionOption["kind"], PermissionKey> = {
  approve: PERMISSIONS.ordersAcceptReject,
  reject: PERMISSIONS.ordersAcceptReject,
  advance: PERMISSIONS.ordersUpdateStatus,
  cancel: PERMISSIONS.ordersCancel,
  shipment: PERMISSIONS.ordersManagePaymentShipping,
  markPaid: PERMISSIONS.ordersManagePaymentShipping,
  deliveryNote: PERMISSIONS.ordersManagePaymentShipping,
  refund: PERMISSIONS.ordersManagePaymentShipping,
}

type Open =
  | { kind: "approve" | "reject" | "cancel" | "markPaid" | "shipment" | "deliveryNote" | "refund" }
  | { kind: "advance"; to: AdvanceStatus }
  | null

export function OrderActionsBar({ order, onChanged }: { order: OrderDetails; onChanged: () => void }) {
  const { can } = usePermission()
  const actions = useOrderActions(order.id, onChanged)
  const [open, setOpen] = useState<Open>(null)
  const close = () => setOpen(null)

  const options = getOrderActions(order).filter((option) => can(REQUIRED_PERMISSION[option.kind]))
  const awaitingPayment = isAwaitingPayment(order)
  if (options.length === 0 && !awaitingPayment) return null

  function renderButton(option: OrderActionOption) {
    switch (option.kind) {
      case "approve":
        return (
          <Button key="approve" onClick={() => setOpen({ kind: "approve" })}>
            <CheckIcon />
            {a.approve}
          </Button>
        )
      case "reject":
        return (
          <Button key="reject" variant="destructive" onClick={() => setOpen({ kind: "reject" })}>
            <XIcon />
            {a.reject}
          </Button>
        )
      case "advance":
        return (
          <Button key="advance" onClick={() => setOpen({ kind: "advance", to: option.to })}>
            <ArrowLeftIcon className="ltr:rotate-180" />
            {a.advance(orderStatusLabels[option.to])}
          </Button>
        )
      case "shipment":
        return (
          <Button key="shipment" variant="outline" onClick={() => setOpen({ kind: "shipment" })}>
            <PlaneTakeoffIcon />
            {order.shipping?.tracking_number ? a.editShipment : a.shipment}
          </Button>
        )
      case "markPaid":
        return (
          <Button key="markPaid" variant="outline" onClick={() => setOpen({ kind: "markPaid" })}>
            <BanknoteIcon />
            {a.markPaid}
          </Button>
        )
      case "deliveryNote":
        return (
          <Button key="deliveryNote" variant="outline" onClick={() => setOpen({ kind: "deliveryNote" })}>
            <NotebookPenIcon />
            {a.deliveryNote}
          </Button>
        )
      case "refund":
        return (
          <Button key="refund" variant="outline" onClick={() => setOpen({ kind: "refund" })}>
            <Undo2Icon />
            {a.refund}
          </Button>
        )
      case "cancel":
        return (
          <Button key="cancel" variant="outline" onClick={() => setOpen({ kind: "cancel" })}>
            <BanIcon />
            {a.cancel}
          </Button>
        )
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ZapIcon className="size-4 text-primary" aria-hidden="true" />
          {a.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {awaitingPayment && (
          <p className="rounded-md bg-warning/15 px-3 py-2 text-sm">{a.awaitingPayment}</p>
        )}
        {options.length > 0 && <div className="flex flex-wrap gap-2">{options.map(renderButton)}</div>}
      </CardContent>

      <ConfirmDialog
        open={open?.kind === "approve"}
        onOpenChange={(value) => !value && close()}
        title={a.approveTitle}
        description={a.approveDescription}
        confirmLabel={a.approve}
        onConfirm={() => actions.approve()}
      />
      <ConfirmDialog
        open={open?.kind === "reject"}
        onOpenChange={(value) => !value && close()}
        title={a.rejectTitle}
        description={a.rejectDescription}
        confirmLabel={a.reject}
        destructive
        reason={{ label: a.rejectReason, required: true }}
        onConfirm={(reason) => actions.reject(reason ?? "")}
      />
      <ConfirmDialog
        open={open?.kind === "advance"}
        onOpenChange={(value) => !value && close()}
        title={open?.kind === "advance" ? a.advanceTitle(orderStatusLabels[open.to]) : ""}
        description={a.advanceDescription}
        confirmLabel={open?.kind === "advance" ? a.advance(orderStatusLabels[open.to]) : undefined}
        onConfirm={() => (open?.kind === "advance" ? actions.advance(open.to) : undefined)}
      />
      <ConfirmDialog
        open={open?.kind === "cancel"}
        onOpenChange={(value) => !value && close()}
        title={a.cancelTitle}
        description={a.cancelDescription}
        confirmLabel={a.cancel}
        destructive
        reason={{ label: a.cancelReason, required: true }}
        onConfirm={(reason) => actions.cancel(reason ?? "")}
      />
      <ConfirmDialog
        open={open?.kind === "markPaid"}
        onOpenChange={(value) => !value && close()}
        title={a.markPaidTitle}
        description={a.markPaidDescription}
        confirmLabel={a.markPaid}
        onConfirm={() => actions.markPaid()}
      />
      {open?.kind === "shipment" && <ShipmentDialog order={order} onClose={close} onSubmit={actions.shipment} />}
      {open?.kind === "deliveryNote" && (
        <DeliveryNoteDialog order={order} onClose={close} onSubmit={actions.deliveryNote} />
      )}
      {open?.kind === "refund" && <RefundDialog order={order} onClose={close} onSubmit={actions.refund} />}
    </Card>
  )
}
