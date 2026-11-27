/**
 * @component ManagedListSection
 * @feature delivery-shipping
 * @purpose One settings list (zones, countries or companies): paged table, add, edit,
 *          activate / deactivate with confirmation.
 * @props queryKey, api (ManagedEntityApi adapter), labels, icon, hasFee, canManage.
 * @data useManagedList → adapter.list; mutations through the adapter (feature API services).
 * @rules - Management actions are shown only with the delivery settings permission
 *          (canManage); the Backend enforces it as well.
 *        - Every mutation refetches the list; nothing is updated optimistically or faked.
 * @uses DataTable, StatusBadge, DataTableRowActions, EntityFormDialog, ConfirmDialog, Card
 * @used-by DeliveryShippingPage
 */
import type { LucideIcon } from "lucide-react"
import { PencilIcon, PlusIcon, PowerIcon, PowerOffIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EntityFormDialog } from "@/features/delivery-shipping/components/EntityFormDialog"
import { useManagedList, MANAGED_LIST_PAGE_SIZE } from "@/features/delivery-shipping/hooks/useManagedList"
import { deliveryShippingLabels, type ManagedEntityLabels } from "@/features/delivery-shipping/labels"
import type {
  ManagedEntity,
  ManagedEntityApi,
  ManagedEntityInput,
} from "@/features/delivery-shipping/types/managed-entity.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { formatAmount } from "@/shared/lib/format/number"

const c = deliveryShippingLabels.common
const col = createDataTableColumnHelper<ManagedEntity>()

type ManagedListSectionProps<T extends ManagedEntity> = {
  queryKey: string
  api: ManagedEntityApi<T>
  labels: ManagedEntityLabels
  icon: LucideIcon
  hasFee: boolean
  canManage: boolean
}

export function ManagedListSection<T extends ManagedEntity>({
  queryKey,
  api,
  labels,
  icon: Icon,
  hasFee,
  canManage,
}: ManagedListSectionProps<T>) {
  const { data, error, isLoading, isRetrying, refetch, setPage } = useManagedList(queryKey, api)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ManagedEntity | null>(null)
  const [toggling, setToggling] = useState<ManagedEntity | null>(null)

  const columns = useMemo(() => {
    const base = [
      col.accessor("name", { header: c.name, enableSorting: false }),
      ...(hasFee
        ? [
            col.accessor("fee", {
              header: c.fee,
              enableSorting: false,
              cell: ({ getValue }) => <span dir="ltr">{formatAmount(getValue())}</span>,
            }),
          ]
        : []),
      col.accessor("active", {
        header: c.status,
        enableSorting: false,
        cell: ({ getValue }) =>
          getValue() ? (
            <StatusBadge label={c.active} tone="success" />
          ) : (
            <StatusBadge label={c.inactive} tone="neutral" />
          ),
      }),
    ]
    if (!canManage) return base
    return [
      ...base,
      col.display({
        id: "actions",
        header: () => <span className="sr-only">{c.actions}</span>,
        cell: ({ row }) => (
          <DataTableRowActions
            actions={[
              {
                label: c.edit,
                icon: PencilIcon,
                onSelect: () => {
                  setEditing(row.original)
                  setFormOpen(true)
                },
              },
              {
                label: row.original.active ? c.deactivate : c.activate,
                icon: row.original.active ? PowerOffIcon : PowerIcon,
                destructive: row.original.active,
                onSelect: () => setToggling(row.original),
              },
            ]}
          />
        ),
      }),
    ]
  }, [canManage, hasFee])

  async function handleSubmit(input: ManagedEntityInput) {
    if (editing) await api.update(editing.id, input)
    else await api.create(input)
    setFormOpen(false)
    refetch()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="size-4 text-primary" aria-hidden="true" />
          {labels.title}
        </CardTitle>
        <CardDescription>{labels.description}</CardDescription>
        {canManage && (
          <CardAction>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              <PlusIcon />
              {labels.add}
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {!canManage && <p className="text-sm text-muted-foreground">{c.readOnlyNotice}</p>}
        <DataTable
          columns={columns}
          data={(data?.items ?? []) as ManagedEntity[]}
          getRowId={(item) => item.id}
          isLoading={isLoading}
          error={error ? { description: error.message } : null}
          onRetry={refetch}
          isRetrying={isRetrying}
          emptyIcon={Icon}
          emptyTitle={labels.emptyTitle}
          pagination={
            data && data.meta.total > MANAGED_LIST_PAGE_SIZE
              ? { page: data.meta.page, pageSize: data.meta.limit, total: data.meta.total, onPageChange: setPage }
              : undefined
          }
        />
      </CardContent>

      <EntityFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        entity={editing}
        hasFee={hasFee}
        labels={labels}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={toggling !== null}
        onOpenChange={(open) => !open && setToggling(null)}
        title={
          toggling
            ? toggling.active
              ? labels.deactivateTitle(toggling.name)
              : labels.activateTitle(toggling.name)
            : ""
        }
        description={toggling?.active ? labels.deactivateDescription : labels.activateDescription}
        confirmLabel={toggling?.active ? c.deactivate : c.activate}
        destructive={toggling?.active}
        onConfirm={async () => {
          if (!toggling) return
          await api.setActive(toggling.id, { active: !toggling.active })
          refetch()
        }}
      />
    </Card>
  )
}
