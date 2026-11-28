/**
 * @component PermissionPicker
 * @feature shared
 * @purpose Grouped permission selection: checkbox per permission, select/clear per section,
 *          global select/clear, and a clear count of what is selected. Read-only mode for details.
 * @props catalog (labeled groups), value (selected keys), onChange, readOnly,
 *        lockedKeys (keys the current admin may not grant — shown disabled).
 * @rules Generic: the catalog is passed in (app/config/permission-catalog.ts); no keys here.
 * @uses Checkbox, Label, Button, Badge
 * @used-by AdminFormDialog, EditPermissionsDialog, RoleFormDialog, details dialogs
 */
import { useId } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { PermissionGroup } from "@/shared/types/access"

const labels = {
  selected: (n: number, total: number) => `تم اختيار ${n} من ${total} صلاحية`,
  groupCount: (n: number, total: number) => `${n} / ${total}`,
  selectAll: "تحديد الكل",
  clearAll: "إلغاء الكل",
  selectGroup: "تحديد القسم",
  clearGroup: "إلغاء القسم",
  locked: "لا يمكنك منح صلاحية لا تملكها.",
}

export function PermissionPicker({
  catalog,
  value,
  onChange,
  readOnly = false,
  lockedKeys = [],
  className,
}: {
  catalog: readonly PermissionGroup[]
  value: readonly string[]
  onChange?: (next: string[]) => void
  readOnly?: boolean
  lockedKeys?: readonly string[]
  className?: string
}) {
  const baseId = useId()
  const selected = new Set(value)
  const locked = new Set(lockedKeys)
  const total = catalog.reduce((sum, group) => sum + group.permissions.length, 0)
  const selectable = (keys: string[]) => keys.filter((key) => !locked.has(key))

  function apply(keys: string[], checked: boolean) {
    const next = new Set(selected)
    for (const key of selectable(keys)) {
      if (checked) next.add(key)
      else next.delete(key)
    }
    onChange?.([...next])
  }

  const allKeys = catalog.flatMap((group) => group.permissions.map((p) => p.key))

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={selected.size ? "default" : "secondary"} aria-live="polite">
          {labels.selected(value.filter((key) => allKeys.includes(key)).length, total)}
        </Badge>
        {!readOnly && (
          <>
            <Button type="button" variant="ghost" size="xs" onClick={() => apply(allKeys, true)}>
              {labels.selectAll}
            </Button>
            <Button type="button" variant="ghost" size="xs" onClick={() => apply(allKeys, false)}>
              {labels.clearAll}
            </Button>
          </>
        )}
      </div>
      {locked.size > 0 && !readOnly && <p className="text-xs text-muted-foreground">{labels.locked}</p>}

      {catalog.map((group, groupIndex) => {
        const keys = group.permissions.map((p) => p.key)
        const count = keys.filter((key) => selected.has(key)).length
        const groupState = count === keys.length ? true : count > 0 ? "indeterminate" : false
        const groupId = `${baseId}-g${groupIndex}`
        const allLocked = selectable(keys).length === 0
        return (
          <fieldset
            key={group.id}
            className={cn("rounded-lg border p-3", count > 0 && "border-primary/40 bg-primary/5")}
          >
            <legend className="sr-only">{group.label}</legend>
            <div className="mb-2 flex items-center gap-2 border-b pb-2">
              {!readOnly && (
                <Checkbox
                  id={groupId}
                  checked={groupState}
                  disabled={allLocked}
                  onCheckedChange={(checked) => apply(keys, checked === true)}
                  aria-label={`${count === keys.length ? labels.clearGroup : labels.selectGroup} — ${group.label}`}
                />
              )}
              <Label htmlFor={readOnly ? undefined : groupId} className="font-semibold">
                {group.label}
              </Label>
              <span className="ms-auto text-xs text-muted-foreground tabular-nums">
                {labels.groupCount(count, keys.length)}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {group.permissions.map((permission, index) => {
                const itemId = `${groupId}-${index}`
                const isChecked = selected.has(permission.key)
                if (readOnly && !isChecked) {
                  return (
                    <span key={permission.key} className="text-sm text-muted-foreground line-through decoration-muted-foreground/40">
                      {permission.label}
                    </span>
                  )
                }
                return (
                  <div key={permission.key} className="flex items-center gap-2">
                    <Checkbox
                      id={itemId}
                      checked={isChecked}
                      disabled={readOnly || locked.has(permission.key)}
                      onCheckedChange={(checked) => apply([permission.key], checked === true)}
                    />
                    <Label htmlFor={itemId} className={cn("font-normal", isChecked && "font-medium")}>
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
