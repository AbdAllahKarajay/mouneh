/**
 * @page AdminsPage
 * @feature super-admin/admins
 * @purpose Admin management (ADM-31): list, details, add, edit, activate/deactivate, assign role.
 * @data useAdmins → adminsApi (PROPOSED contract).
 * @rules - Super Admin only (route guard + sidebar visibility).
 *        - The signed-in admin cannot change their own role or deactivate themself
 *          (and the Backend must enforce it too).
 *        - Super Admin accounts have no assignable role.
 *        - Every mutation reloads the list from the Backend.
 * @uses DataTable, AdminFormDialog, AssignRoleDialog, ConfirmDialog, Dialog, DescriptionList
 * @used-by part-b-routes.tsx (/admin/admins)
 * @spec concept.md §12 · IMPLEMENTATION_PLAN §12.1
 */
import { EyeIcon, PencilIcon, PlusIcon, PowerIcon, PowerOffIcon, ShieldCheckIcon, UserCogIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { adminsApi } from "@/features/super-admin/admins/api/admins.api"
import { AdminFormDialog } from "@/features/super-admin/admins/components/AdminFormDialog"
import { AssignRoleDialog } from "@/features/super-admin/admins/components/AssignRoleDialog"
import { ADMINS_PAGE_SIZE, useAdmins } from "@/features/super-admin/admins/hooks/useAdmins"
import { adminsLabels as L } from "@/features/super-admin/admins/labels"
import type { Admin, AdminAccountStatus } from "@/features/super-admin/admins/types/admin.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { DataTableRowActions, type RowAction } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { useAuth } from "@/shared/hooks/useAuth"
import { displayValue, formatDateTime } from "@/shared/lib/format/date"

const c = L.columns
const col = createDataTableColumnHelper<Admin>()

type Dialogs =
  | { kind: "form"; admin: Admin | null }
  | { kind: "role"; admin: Admin }
  | { kind: "toggle"; admin: Admin }
  | { kind: "details"; admin: Admin }
  | null

const statusOptions = (Object.keys(L.status) as AdminAccountStatus[]).map((value) => ({
  value,
  label: L.status[value],
}))

export function AdminsPage() {
  const { user } = useAuth()
  const list = useAdmins()
  const [dialog, setDialog] = useState<Dialogs>(null)

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("name", {
          header: c.name,
          enableSorting: false,
          cell: ({ row }) => (
            <span className="font-medium">
              {row.original.name}
              {row.original.id === user?.id && <span className="ms-1 text-muted-foreground">{L.you}</span>}
            </span>
          ),
        }),
        col.accessor("email", {
          header: c.email,
          enableSorting: false,
          cell: ({ getValue }) => <span dir="ltr">{displayValue(getValue())}</span>,
        }),
        col.accessor("role_type", {
          header: c.type,
          enableSorting: false,
          cell: ({ getValue }) => L.roleType[getValue()],
        }),
        col.accessor("role_name", {
          header: c.role,
          enableSorting: false,
          cell: ({ getValue }) => displayValue(getValue()),
        }),
        col.accessor("status", {
          header: c.status,
          enableSorting: false,
          cell: ({ getValue }) => (
            <StatusBadge label={L.status[getValue()]} tone={getValue() === "active" ? "success" : "neutral"} />
          ),
        }),
        col.accessor("created_at", {
          header: c.createdAt,
          enableSorting: false,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDateTime(getValue())}</span>,
        }),
        col.display({
          id: "actions",
          header: () => <span className="sr-only">{c.actions}</span>,
          cell: ({ row }) => {
            const admin = row.original
            const isSelf = admin.id === user?.id
            const actions: RowAction[] = [
              { label: L.actions.details, icon: EyeIcon, onSelect: () => setDialog({ kind: "details", admin }) },
              { label: L.actions.edit, icon: PencilIcon, onSelect: () => setDialog({ kind: "form", admin }) },
            ]
            if (admin.role_type === "admin" && !isSelf) {
              actions.push({
                label: L.actions.assignRole,
                icon: ShieldCheckIcon,
                onSelect: () => setDialog({ kind: "role", admin }),
              })
            }
            if (!isSelf) {
              actions.push({
                label: admin.status === "active" ? L.actions.deactivate : L.actions.activate,
                icon: admin.status === "active" ? PowerOffIcon : PowerIcon,
                destructive: admin.status === "active",
                onSelect: () => setDialog({ kind: "toggle", admin }),
              })
            }
            return <DataTableRowActions actions={actions} />
          },
        }),
      ]),
    [user?.id]
  )

  const closeDialog = () => setDialog(null)
  const toggling = dialog?.kind === "toggle" ? dialog.admin : null

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <DataTable
        columns={columns}
        data={list.data?.items ?? []}
        getRowId={(admin) => admin.id}
        isLoading={list.isLoading}
        error={list.error ? { description: list.error.message } : null}
        onRetry={list.refetch}
        isRetrying={list.isRetrying}
        emptyIcon={UserCogIcon}
        emptyTitle={L.empty}
        search={{ value: list.search, onChange: list.setSearch, placeholder: L.searchPlaceholder }}
        filters={
          <DataTableFilterSelect
            label={L.filterStatus}
            value={list.status}
            options={statusOptions}
            allLabel={L.all}
            onChange={(value) => list.setStatus(value as AdminAccountStatus | undefined)}
          />
        }
        actions={
          <Button size="sm" onClick={() => setDialog({ kind: "form", admin: null })}>
            <PlusIcon />
            {L.add}
          </Button>
        }
        pagination={
          list.data && list.data.meta.total > ADMINS_PAGE_SIZE
            ? {
                page: list.data.meta.page,
                pageSize: list.data.meta.limit,
                total: list.data.meta.total,
                onPageChange: list.setPage,
              }
            : undefined
        }
      />
      <p className="text-xs text-muted-foreground">{L.selfNotice}</p>

      {dialog?.kind === "form" && (
        <AdminFormDialog admin={dialog.admin} onClose={closeDialog} onSaved={list.refetch} />
      )}
      {dialog?.kind === "role" && (
        <AssignRoleDialog admin={dialog.admin} onClose={closeDialog} onSaved={list.refetch} />
      )}
      {dialog?.kind === "details" && (
        <Dialog open onOpenChange={(open) => !open && closeDialog()}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{L.details.title}</DialogTitle>
            </DialogHeader>
            <DescriptionList
              items={[
                { label: c.name, value: dialog.admin.name },
                { label: c.email, value: <span dir="ltr">{displayValue(dialog.admin.email)}</span> },
                { label: c.type, value: L.roleType[dialog.admin.role_type] },
                { label: c.role, value: displayValue(dialog.admin.role_name) },
                { label: c.status, value: L.status[dialog.admin.status] },
                { label: c.createdAt, value: formatDateTime(dialog.admin.created_at) },
              ]}
            />
            <DialogFooter>
              <Button variant="outline" onClick={closeDialog}>
                {L.details.close}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      <ConfirmDialog
        open={toggling !== null}
        onOpenChange={(open) => !open && closeDialog()}
        title={
          toggling
            ? toggling.status === "active"
              ? L.toggle.deactivateTitle(toggling.name)
              : L.toggle.activateTitle(toggling.name)
            : ""
        }
        description={toggling?.status === "active" ? L.toggle.deactivateDescription : L.toggle.activateDescription}
        confirmLabel={toggling?.status === "active" ? L.actions.deactivate : L.actions.activate}
        destructive={toggling?.status === "active"}
        onConfirm={async () => {
          if (!toggling) return
          await adminsApi.setStatus(toggling.id, { status: toggling.status === "active" ? "disabled" : "active" })
          list.refetch()
        }}
      />
    </div>
  )
}
