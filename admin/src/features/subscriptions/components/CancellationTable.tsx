import { ClipboardListIcon } from "lucide-react"
import { useMemo, type ComponentProps } from "react"
import { Link } from "react-router-dom"

import { subscriptionDetailsPath } from "@/app/router/paths"
import { cancellationStatuses, subscriptionLabels as L } from "@/features/subscriptions/labels"
import type { Cancellation } from "@/features/subscriptions/types/subscription.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { formatDateTime } from "@/shared/lib/format/date"

const column = createDataTableColumnHelper<Cancellation>()
type Props = Omit<ComponentProps<typeof DataTable<Cancellation>>, "columns" | "getRowId"> & {
  withinSubscription?: boolean
  onReview?: (request: Cancellation, approve: boolean) => void
  canApprove?: boolean
}

export function CancellationTable({ withinSubscription, onReview, canApprove, ...table }: Props) {
  const columns = useMemo(() => column.columns([
    column.accessor("id", { header: L.cancellation.id, cell: ({ getValue }) => <bdi>#{getValue()}</bdi> }),
    ...(!withinSubscription ? [column.accessor("subscription_id", {
      header: L.record.id,
      cell: ({ getValue }) => (
        <Link to={subscriptionDetailsPath(getValue())} className="font-medium text-primary underline-offset-4 hover:underline">
          <bdi>#{getValue()}</bdi>
        </Link>
      ),
    })] : []),
    column.accessor("requested_at", { header: L.cancellation.date, cell: ({ getValue }) => formatDateTime(getValue()) }),
    column.accessor("status", {
      header: L.status, cell: ({ getValue }) => <StatusBadge {...cancellationStatuses[getValue()]} />,
    }),
    column.accessor("reason", {
      header: L.cancellation.reason,
      cell: ({ getValue }) => <span className="block max-w-72 whitespace-normal wrap-break-word">{getValue() || "—"}</span>,
    }),
    column.accessor("reviewed_at", { header: L.cancellation.reviewDate, cell: ({ getValue }) => formatDateTime(getValue()) }),
    ...(onReview ? [column.display({
      id: "actions",
      header: () => <span className="sr-only">{L.actions}</span>,
      cell: ({ row: { original: request } }) => request.status === "pending" && (
        <DataTableRowActions actions={[
          { label: L.cancellation.approve, disabled: !canApprove, onSelect: () => onReview(request, true) },
          { label: L.cancellation.reject, destructive: true, onSelect: () => onReview(request, false) },
        ]} />
      ),
    })] : []),
  ]), [canApprove, onReview, withinSubscription])
  return (
    <DataTable columns={columns} getRowId={(record) => record.id} emptyIcon={ClipboardListIcon}
      emptyTitle={L.cancellation.empty} {...table} />
  )
}
