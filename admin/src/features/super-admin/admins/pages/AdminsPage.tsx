/**
 * @page AdminsPage
 * @feature super-admin/admins
 * @purpose Admin management (ADM-31, updated 2026-11-28): list, details, add (with password and
 *          custom permissions), edit, edit permissions, activate/deactivate, delete.
 * @data useAdmins → adminsApi (PROPOSED; preview source while VITE_PREVIEW_DATA is on).
 * @rules - Each action requires its admins.* permission; Super Admin has full access.
 *        - The signed-in admin cannot edit their own permissions, deactivate or delete themself.
 *        - Super Admin accounts have full access: no permission editing for them.
 *        - Passwords are never shown (table or details).
 *        - Every mutation reloads the list.
 * @uses DataTable, AdminFormDialog, EditPermissionsDialog, ConfirmDialog, Dialog, PermissionPicker
 * @used-by part-b-routes.tsx (/admin/admins)
 * @spec concept.md §12 · IMPLEMENTATION_PLAN §12.1
 */
import {
  EyeIcon,
  KeyRoundIcon,
  PencilIcon,
  PlusIcon,
  PowerIcon,
  PowerOffIcon,
  Trash2Icon,
  UserCogIcon,
} from "lucide-react"
import { useMemo, useState } from "react"

import { PERMISSION_CATALOG } from "@/app/config/permission-catalog"
import { PERMISSIONS } from "@/app/config/permissions-config"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { adminsApi } from "@/features/super-admin/admins/api/admins.api"
import { AdminFormDialog } from "@/features/super-admin/admins/components/AdminFormDialog"
import { EditPermissionsDialog } from "@/features/super-admin/admins/components/EditPermissionsDialog"
import { ADMINS_PAGE_SIZE, useAdmins } from "@/features/super-admin/admins/hooks/useAdmins"
import { adminsLabels as L } from "@/features/super-admin/admins/labels"
import type { Admin, AdminAccountStatus } from "@/features/super-admin/admins/types/admin.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { DataTableRowActions, type RowAction } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { PermissionPicker } from "@/shared/components/permission-picker/PermissionPicker"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { useAuth } from "@/shared/hooks/useAuth"
import { usePermission } from "@/shared/hooks/usePermission"
import { formatDateTime } from "@/shared/lib/format/date"

const c = L.columns
const col = createDataTableColumnHelper<Admin>()

type Dialogs =
  | { kind: "form"; admin: Admin | null }
  | { kind: "permissions"; admin: Admin }
  | { kind: "toggle"; admin: Admin }
  | { kind: "delete"; admin: Admin }
  | { kind: "details"; admin: Admin }
  | null

const statusOptions = (Object.keys(L.status) as AdminAccountStatus[]).map((value) => ({
  value,
  label: L.status[value],
}))

function PermissionsCell({ admin }: { admin: Admin }) {
  if (admin.role_type === "super_admin") return <Badge>{L.fullAccess}</Badge>
  return <Badge variant="secondary">{L.permissionsCount(admin.permissions.length)}</Badge>
}

export function AdminsPage() {
  const { user } = useAuth()
  const { can } = usePermission()
  const list = useAdmins()
  const [dialog, setDialog] = useState<Dialogs>(null)

  const canCreate = can(PERMISSIONS.adminsCreate)
  const canEdit = can(PERMISSIONS.adminsEdit)
  const canDelete = can(PERMISSIONS.adminsDelete)
  const canManagePermissions = can(PERMISSIONS.adminsManagePermissions)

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
          cell: ({ getValue }) => <span dir="ltr">{getValue()}</span>,
        }),
        col.accessor("role_type", {
          header: c.type,
          enableSorting: false,
          cell: ({ getValue }) => L.roleType[getValue()],
        }),
        col.display({
          id: "permissions",
          header: c.permissions,
          cell: ({ row }) => <PermissionsCell admin={row.original} />,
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
            const isSuper = admin.role_type === "super_admin"
            const actions: RowAction[] = [
              { label: L.actions.details, icon: EyeIcon, onSelect: () => setDialog({ kind: "details", admin }) },
            ]
            if (canEdit) {
              actions.push({ label: L.actions.edit, icon: PencilIcon, onSelect: () => setDialog({ kind: "form", admin }) })
            }
            if (canManagePermissions && !isSuper && !isSelf) {
              actions.push({
                label: L.actions.permissions,
                icon: KeyRoundIcon,
                onSelect: () => setDialog({ kind: "permissions", admin }),
              })
            }
            if (canEdit && !isSelf) {
              actions.push({
                label: admin.status === "active" ? L.actions.deactivate : L.actions.activate,
                icon: admin.status === "active" ? PowerOffIcon : PowerIcon,
                onSelect: () => setDialog({ kind: "toggle", admin }),
              })
            }
            if (canDelete && !isSelf && !isSuper) {
              actions.push({
                label: L.actions.delete,
                icon: Trash2Icon,
                destructive: true,
                onSelect: () => setDialog({ kind: "delete", admin }),
              })
            }
            return <DataTableRowActions actions={actions} />
          },
        }),
      ]),
    [user?.id, canEdit, canDelete, canManagePermissions]
  )

  const closeDialog = () => setDialog(null)
  const toggling = dialog?.kind === "toggle" ? dialog.admin : null
  const deleting = dialog?.kind === "delete" ? dialog.admin : null

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <DataTable
        columns={columns}
        data={list.data?.items ?? []}
        getRowId={(admin) => admin.id}
        isLoading={list.isLoading && !list.data}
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
          canCreate ? (
            <Button size="sm" onClick={() => setDialog({ kind: "form", admin: null })}>
              <PlusIcon />
              {L.add}
            </Button>
          ) : undefined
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
      {dialog?.kind === "permissions" && (
        <EditPermissionsDialog admin={dialog.admin} onClose={closeDialog} onSaved={list.refetch} />
      )}
      {dialog?.kind === "details" && (
        <Dialog open onOpenChange={(open) => !open && closeDialog()}>
          <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>{L.details.title}</DialogTitle>
            </DialogHeader>
            <DescriptionList
              columns={2}
              items={[
                { label: c.name, value: dialog.admin.name },
                { label: c.email, value: <span dir="ltr">{dialog.admin.email}</span> },
                { label: c.type, value: L.roleType[dialog.admin.role_type] },
                { label: c.status, value: L.status[dialog.admin.status] },
                { label: c.createdAt, value: formatDateTime(dialog.admin.created_at) },
              ]}
            />
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">{L.details.permissions}</span>
              {dialog.admin.role_type === "super_admin" ? (
                <p className="text-sm text-muted-foreground">{L.details.superAdminAccess}</p>
              ) : (
                <PermissionPicker catalog={PERMISSION_CATALOG} value={dialog.admin.permissions} readOnly />
              )}
            </div>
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
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && closeDialog()}
        title={deleting ? L.remove.title(deleting.name) : ""}
        description={L.remove.description}
        confirmLabel={L.actions.delete}
        destructive
        onConfirm={async () => {
          if (!deleting) return
          await adminsApi.remove(deleting.id)
          list.refetch()
        }}
      />
    </div>
  )
}
