/**
 * @component OrderActionsBar
 * @feature orders
 * @purpose Shows only the actions allowed for the order and runs them with confirmation:
 *          approve, reject (reason required), advance to the next status, ship (ADM-23),
 *          cancel (when can_cancel; reason optional per contract).
 * @props order (from the Backend), onChanged (reload the order after a success).
 * @data Actions from status-flow.getOrderActions (Backend `available_actions` first);
 *       mutations through useOrderActions → ordersApi.
 * @rules - No free status dropdown; one explicit next step only.
 *        - Each action requires its own permission (orders.approve / reject / update_status /
 *          cancel); hidden actions are also enforced by the Backend.
 *        - awaiting_payment is informational: payment confirmation is Backend-only.
 * @uses ConfirmDialog, ShipOrderDialog, Button, usePermission
 * @used-by OrderDetailsPage
 * @spec IMPLEMENTATION_PLAN §8.6–§8.10
 */
import {
  ArrowLeftIcon,
  BanIcon,
  CheckIcon,
  InfoIcon,
  PlaneTakeoffIcon,
  XIcon,
  ZapIcon,
} from "lucide-react"
import { useState } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShipOrderDialog } from "@/features/orders/components/ShipOrderDialog"
import { useOrderActions } from "@/features/orders/hooks/useOrderActions"
import { orderStatusLabels, ordersLabels } from "@/features/orders/labels"
import { getOrderActions, type OrderActionOption } from "@/features/orders/lib/status-flow"
import type { Order, OrderStatus } from "@/features/orders/types/order.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { usePermission } from "@/shared/hooks/usePermission"

const a = ordersLabels.actions

type Pending =
  | { kind: "approve"; to: OrderStatus }
  | { kind: "reject" }
  | { kind: "advance"; to: OrderStatus }
  | { kind: "cancel" }
  | null

export function OrderActionsBar({ order, onChanged }: { order: Order; onChanged: () => void }) {
  const { can } = usePermission()
  const actions = useOrderActions(order.id, onChanged)
  const [pending, setPending] = useState<Pending>(null)
  const [shipOpen, setShipOpen] = useState(false)

  // Each action needs its own permission (app/config/permissions-config.ts).
  const allowedByPermission = (option: OrderActionOption) => {
    switch (option.kind) {
      case "approve":
        return can(PERMISSIONS.ordersApprove)
      case "reject":
        return can(PERMISSIONS.ordersReject)
      case "advance":
      case "ship":
        return can(PERMISSIONS.ordersUpdateStatus)
      case "cancel":
        return can(PERMISSIONS.ordersCancel)
    }
  }
  const options = getOrderActions(order).filter(allowedByPermission)
  if (options.length === 0 && order.status !== "awaiting_payment") return null
  const cancelOption = options.find((o): o is Extract<OrderActionOption, { kind: "cancel" }> => o.kind === "cancel")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ZapIcon className="size-4 text-primary" aria-hidden="true" />
          {a.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {order.status === "awaiting_payment" && (
          <p className="flex items-start gap-2 rounded-md bg-warning/15 px-3 py-2 text-sm">
            <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {a.awaitingPaymentNote}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            switch (option.kind) {
              case "approve":
                return (
                  <Button key="approve" onClick={() => setPending({ kind: "approve", to: option.to })}>
                    <CheckIcon />
                    {a.approve}
                  </Button>
                )
              case "reject":
                return (
                  <Button key="reject" variant="destructive" onClick={() => setPending({ kind: "reject" })}>
                    <XIcon />
                    {a.reject}
                  </Button>
                )
              case "advance":
                return (
                  <Button key="advance" onClick={() => setPending({ kind: "advance", to: option.to })}>
                    <ArrowLeftIcon className="ltr:rotate-180" />
                    {a.advance(orderStatusLabels[option.to])}
                  </Button>
                )
              case "ship":
                return (
                  <Button key="ship" onClick={() => setShipOpen(true)}>
                    <PlaneTakeoffIcon />
                    {a.ship}
                  </Button>
                )
              case "cancel":
                return (
                  <Button
                    key="cancel"
                    variant="outline"
                    disabled={!option.allowed}
                    onClick={() => setPending({ kind: "cancel" })}
                  >
                    <BanIcon />
                    {a.cancel}
                  </Button>
                )
            }
          })}
        </div>

        {cancelOption && !cancelOption.allowed && (
          <p className="text-sm text-muted-foreground">{a.cancelNotAllowed}</p>
        )}
        {options.length === 0 && <p className="text-sm text-muted-foreground">{a.noActions}</p>}
      </CardContent>

      <ConfirmDialog
        open={pending?.kind === "approve"}
        onOpenChange={(open) => !open && setPending(null)}
        title={a.approveTitle}
        description={pending?.kind === "approve" ? a.approveDescription(orderStatusLabels[pending.to]) : undefined}
        confirmLabel={a.approve}
        onConfirm={() => actions.approve()}
      />
      <ConfirmDialog
        open={pending?.kind === "reject"}
        onOpenChange={(open) => !open && setPending(null)}
        title={a.rejectTitle}
        description={a.rejectDescription}
        confirmLabel={a.reject}
        destructive
        reason={{ label: a.rejectReason, required: true }}
        onConfirm={(reason) => actions.reject(reason ?? "")}
      />
      <ConfirmDialog
        open={pending?.kind === "advance"}
        onOpenChange={(open) => !open && setPending(null)}
        title={pending?.kind === "advance" ? a.advanceTitle(orderStatusLabels[pending.to]) : ""}
        description={a.advanceDescription}
        confirmLabel={pending?.kind === "advance" ? a.advance(orderStatusLabels[pending.to]) : undefined}
        onConfirm={() => (pending?.kind === "advance" ? actions.advance(pending.to) : undefined)}
      />
      <ConfirmDialog
        open={pending?.kind === "cancel"}
        onOpenChange={(open) => !open && setPending(null)}
        title={a.cancelTitle}
        description={a.cancelDescription}
        confirmLabel={a.cancel}
        destructive
        reason={{ label: a.cancelReason }}
        onConfirm={(reason) => actions.cancel(reason)}
      />
      <ShipOrderDialog open={shipOpen} onOpenChange={setShipOpen} onSubmit={(body) => actions.ship(body)} />
    </Card>
  )
}
