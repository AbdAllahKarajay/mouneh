/**
 * @component PermissionMatrix
 * @feature super-admin/roles-permissions
 * @purpose Permission matrix grouped by module (plan §12.2): checkbox per permission and
 *          "select all" per module. Read-only mode for role details.
 * @props catalog (from the Backend), value (selected keys), onChange, readOnly.
 * @rules Shows exactly the catalog the Backend returns — no hardcoded permission keys.
 * @uses Checkbox, Label
 * @used-by RoleFormDialog, RoleDetailsDialog
 */
import { useId } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { rolesLabels as L } from "@/features/super-admin/roles-permissions/labels"
import type { Permission } from "@/features/super-admin/roles-permissions/types/role.types"

function groupByModule(catalog: readonly Permission[]) {
  const groups = new Map<string, Permission[]>()
  for (const permission of catalog) {
    const list = groups.get(permission.module) ?? []
    list.push(permission)
    groups.set(permission.module, list)
  }
  return [...groups.entries()]
}

export function PermissionMatrix({
  catalog,
  value,
  onChange,
  readOnly = false,
}: {
  catalog: readonly Permission[]
  value: readonly string[]
  onChange?: (next: string[]) => void
  readOnly?: boolean
}) {
  const baseId = useId()
  const selected = new Set(value)

  function toggle(keys: string[], checked: boolean) {
    const next = new Set(selected)
    for (const key of keys) {
      if (checked) next.add(key)
      else next.delete(key)
    }
    onChange?.([...next])
  }

  return (
    <div className="flex flex-col gap-3">
      {groupByModule(catalog).map(([module, permissions], groupIndex) => {
        const keys = permissions.map((p) => p.key)
        const count = keys.filter((key) => selected.has(key)).length
        const allChecked = count === keys.length ? true : count > 0 ? "indeterminate" : false
        const groupId = `${baseId}-g${groupIndex}`
        return (
          <fieldset key={module} className="rounded-lg border p-3">
            <legend className="sr-only">{module}</legend>
            <div className="mb-2 flex items-center gap-2 border-b pb-2">
              {!readOnly && (
                <Checkbox
                  id={groupId}
                  checked={allChecked}
                  onCheckedChange={(checked) => toggle(keys, checked === true)}
                  aria-label={`${L.matrix.selectAll} — ${module}`}
                />
              )}
              <Label htmlFor={readOnly ? undefined : groupId} className="font-semibold">
                {module}
              </Label>
              <span className="ms-auto text-xs text-muted-foreground">
                {L.matrix.selected(count, keys.length)}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {permissions.map((permission, index) => {
                const itemId = `${groupId}-${index}`
                return (
                  <div key={permission.key} className="flex items-center gap-2">
                    <Checkbox
                      id={itemId}
                      checked={selected.has(permission.key)}
                      disabled={readOnly}
                      onCheckedChange={(checked) => toggle([permission.key], checked === true)}
                    />
                    <Label htmlFor={itemId} className="font-normal">
                      {permission.label}
                    </Label>
                  </div>
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}
