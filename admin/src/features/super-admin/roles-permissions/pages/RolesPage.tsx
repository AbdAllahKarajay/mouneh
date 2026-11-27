/**
 * @page RolesPage
 * @feature super-admin/roles-permissions
 * @purpose Roles & permissions (ADM-32): roles list, role details (read-only matrix),
 *          create and edit roles with the permission matrix.
 * @data useRoles / usePermissionsCatalog → rolesApi (PROPOSED). Assigning a role to an admin
 *       happens in Admin Management (ADM-31).
 * @rules Only permission keys returned by the Backend are used. Super Admin needs no role.
 * @uses DataTable, RoleFormDialog, PermissionMatrix, Dialog
 * @used-by part-b-routes.tsx (/admin/roles)
 * @spec concept.md §12 · IMPLEMENTATION_PLAN §12.2
 */
import { EyeIcon, PencilIcon, PlusIcon, ShieldCheckIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PermissionMatrix } from "@/features/super-admin/roles-permissions/components/PermissionMatrix"
import { RoleFormDialog } from "@/features/super-admin/roles-permissions/components/RoleFormDialog"
import { usePermissionsCatalog, useRoles } from "@/features/super-admin/roles-permissions/hooks/useRoles"
import { rolesLabels as L } from "@/features/super-admin/roles-permissions/labels"
import type { Role } from "@/features/super-admin/roles-permissions/types/role.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { displayValue } from "@/shared/lib/format/date"

const c = L.columns
const col = createDataTableColumnHelper<Role>()

type Dialogs = { kind: "form"; role: Role | null } | { kind: "details"; role: Role } | null

function RoleDetailsDialog({ role, onClose }: { role: Role; onClose: () => void }) {
  const catalog = usePermissionsCatalog()
  const granted = (catalog.data ?? []).filter((permission) => role.permissions.includes(permission.key))
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{L.details.title(role.name)}</DialogTitle>
        </DialogHeader>
        {catalog.isLoading ? (
          <LoadingState className="min-h-24" />
        ) : catalog.error ? (
          <p role="alert" className="text-sm text-destructive">
            {L.matrix.catalogError} {catalog.error.message}
          </p>
        ) : granted.length === 0 ? (
          <p className="text-sm text-muted-foreground">{L.details.none}</p>
        ) : (
          <PermissionMatrix catalog={granted} value={role.permissions} readOnly />
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {L.details.close}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function RolesPage() {
  const roles = useRoles()
  const [dialog, setDialog] = useState<Dialogs>(null)

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("name", {
          header: c.name,
          enableSorting: false,
          cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
        }),
        col.accessor("description", {
          header: c.description,
          enableSorting: false,
          cell: ({ getValue }) => displayValue(getValue()),
        }),
        col.accessor("permissions", {
          header: c.permissions,
          enableSorting: false,
          cell: ({ getValue }) => getValue().length,
        }),
        col.accessor("admins_count", {
          header: c.admins,
          enableSorting: false,
          cell: ({ getValue }) => displayValue(getValue()),
        }),
        col.display({
          id: "actions",
          header: () => <span className="sr-only">{c.actions}</span>,
          cell: ({ row }) => (
            <DataTableRowActions
              actions={[
                { label: L.actions.details, icon: EyeIcon, onSelect: () => setDialog({ kind: "details", role: row.original }) },
                { label: L.actions.edit, icon: PencilIcon, onSelect: () => setDialog({ kind: "form", role: row.original }) },
              ]}
            />
          ),
        }),
      ]),
    []
  )

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <DataTable
        columns={columns}
        data={roles.data ?? []}
        getRowId={(role) => role.id}
        isLoading={roles.isLoading}
        error={roles.error ? { description: roles.error.message } : null}
        onRetry={roles.refetch}
        isRetrying={roles.isRetrying}
        emptyIcon={ShieldCheckIcon}
        emptyTitle={L.empty}
        actions={
          <Button size="sm" onClick={() => setDialog({ kind: "form", role: null })}>
            <PlusIcon />
            {L.add}
          </Button>
        }
      />
      <p className="text-xs text-muted-foreground">{L.superAdminNote}</p>

      {dialog?.kind === "form" && (
        <RoleFormDialog role={dialog.role} onClose={() => setDialog(null)} onSaved={roles.refetch} />
      )}
      {dialog?.kind === "details" && <RoleDetailsDialog role={dialog.role} onClose={() => setDialog(null)} />}
    </div>
  )
}
