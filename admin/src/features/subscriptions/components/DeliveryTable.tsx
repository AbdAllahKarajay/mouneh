import { TruckIcon } from "lucide-react"
import { useMemo, useState, type ComponentProps } from "react"
import { Link } from "react-router-dom"

import { subscriptionDetailsPath } from "@/app/router/paths"
import { PERMISSIONS } from "@/app/config/permissions-config"
import { useUpdateDelivery } from "@/features/subscriptions/hooks/useSubscriptions"
import { deliveryActions, deliveryStatuses, subscriptionLabels as L } from "@/features/subscriptions/labels"
import type { Delivery, DeliveryStatus, DeliveryUpdate } from "@/features/subscriptions/types/subscription.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { usePermission } from "@/shared/hooks/usePermission"
import { formatDate, formatDateTime } from "@/shared/lib/format/date"

const column = createDataTableColumnHelper<Delivery>()
const transitions: Record<DeliveryStatus, DeliveryUpdate["status"][]> = {
  scheduled: ["preparing", "cancelled"],
  preparing: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
}

function DeliveryConfirmation({ delivery, status, onClose }: {
  delivery: Delivery; status: DeliveryUpdate["status"]; onClose: () => void
}) {
  const action = useUpdateDelivery(delivery.subscription_id, delivery.id)
  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={deliveryActions[status]}
      description={L.delivery.confirm(delivery.id, status)}
      confirmLabel={deliveryActions[status]}
      destructive={status === "cancelled"}
      onConfirm={async () => { await action.run(status) }}
    />
  )
}

type Props = Omit<ComponentProps<typeof DataTable<Delivery>>, "columns" | "getRowId"> & {
  withinSubscription?: boolean
  subscriptionActive?: boolean
}

export function DeliveryTable({ withinSubscription, subscriptionActive, ...table }: Props) {
  const { can } = usePermission()
  const canView = can(PERMISSIONS.subscriptionsView)
  const canUpdate = can(PERMISSIONS.subscriptionsUpdateDeliveryStatus) && subscriptionActive !== false
  const [dialog, setDialog] = useState<{ delivery: Delivery; status: DeliveryUpdate["status"] } | null>(null)

  const columns = useMemo(() => column.columns([
    column.accessor("id", { header: L.delivery.id, cell: ({ getValue }) => <bdi>#{getValue()}</bdi> }),
    ...(!withinSubscription ? [column.accessor("subscription_id", {
      header: L.record.id,
      cell: ({ getValue }) => canView ? (
        <Link to={subscriptionDetailsPath(getValue())} className="font-medium text-primary underline-offset-4 hover:underline">
          <bdi>#{getValue()}</bdi>
        </Link>
      ) : <bdi>#{getValue()}</bdi>,
    })] : []),
    column.accessor("delivery_date", { header: L.delivery.date, cell: ({ getValue }) => formatDate(getValue()) }),
    column.accessor("status", {
      header: L.status,
      cell: ({ getValue }) => <StatusBadge {...deliveryStatuses[getValue()]} />,
    }),
    column.accessor("updated_at", { header: L.delivery.updated, cell: ({ getValue }) => formatDateTime(getValue()) }),
    ...(canUpdate ? [column.display({
      id: "actions",
      header: () => <span className="sr-only">{L.actions}</span>,
      cell: ({ row: { original: delivery } }) => (
        <DataTableRowActions actions={transitions[delivery.status].map((status) => ({
          label: deliveryActions[status], destructive: status === "cancelled", onSelect: () => setDialog({ delivery, status }),
        }))} />
      ),
    })] : []),
  ]), [canUpdate, canView, withinSubscription])

  return (
    <>
      <DataTable columns={columns} getRowId={(delivery) => delivery.id} emptyIcon={TruckIcon} emptyTitle={L.delivery.empty} {...table} />
      {dialog && canUpdate && <DeliveryConfirmation {...dialog} onClose={() => setDialog(null)} />}
    </>
  )
}
