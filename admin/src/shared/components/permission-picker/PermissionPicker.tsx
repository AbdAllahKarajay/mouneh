/**
 * @component PermissionPicker
 * @feature shared
 * @purpose Grouped permission selection: checkbox per permission, select/clear per section,
 *          global select/clear, and a clear count of what is selected. Read-only mode for details.
 * @props catalog (labeled groups), value (selected keys), onChange, readOnly.
 * @rules - Generic: the catalog is passed in (app/config/permission-catalog.ts); no keys here.
 *        - Dependencies come from the catalog (`implies`): checking a key also checks the view key
 *          it requires (named under it), and unchecking a view key unchecks the keys that require it (concept §12).
 * @look Website cards: paper sections with the stroke border, a cream tint and burgundy edge once a
 *       section has a selection, a count pill per section and a thin progress bar for the total.
 * @uses Checkbox, Label, Button, Badge
 * @used-by AdminFormDialog, EditPermissionsDialog, admin details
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
  requires: (label: string) => `تتطلب: ${label}`,
}

export function PermissionPicker({
  catalog,
  value,
  onChange,
  readOnly = false,
  className,
}: {
  catalog: readonly PermissionGroup[]
  value: readonly string[]
  onChange?: (next: string[]) => void
  readOnly?: boolean
  className?: string
}) {
  const baseId = useId()
  const selected = new Set(value)
  const permissions = catalog.flatMap((group) => group.permissions)
  const total = permissions.length
  const labelOf = new Map(permissions.map((p) => [p.key, p.label]))

  function apply(keys: string[], checked: boolean) {
    const next = new Set(selected)
    for (const key of keys) {
      if (checked) next.add(key)
      else next.delete(key)
    }
    for (const permission of permissions) {
      if (!permission.implies || !next.has(permission.key)) continue
      if (checked) next.add(permission.implies)
      else if (!next.has(permission.implies)) next.delete(permission.key)
    }
    onChange?.([...next])
  }

  const allKeys = catalog.flatMap((group) => group.permissions.map((p) => p.key))
  const selectedCount = value.filter((key) => allKeys.includes(key)).length

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={selected.size ? "default" : "secondary"} aria-live="polite">
          {labels.selected(selectedCount, total)}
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
        <span aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--brand-cream)]">
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${total ? (selectedCount / total) * 100 : 0}%` }}
          />
        </span>
      </div>

      {catalog.map((group, groupIndex) => {
        const keys = group.permissions.map((p) => p.key)
        const count = keys.filter((key) => selected.has(key)).length
        const groupState = count === keys.length ? true : count > 0 ? "indeterminate" : false
        const groupId = `${baseId}-g${groupIndex}`
        return (
          <fieldset
            key={group.id}
            className={cn(
              "rounded-2xl border border-[var(--brand-stroke)] bg-[var(--brand-paper)] p-3 transition-colors",
              count > 0 && "border-primary/35 bg-[color-mix(in_oklab,var(--brand-cream)_45%,var(--brand-paper))]"
            )}
          >
            <legend className="sr-only">{group.label}</legend>
            <div className="mb-2 flex items-center gap-2 border-b border-dashed border-[var(--brand-stroke)] pb-2">
              {!readOnly && (
                <Checkbox
                  id={groupId}
                  checked={groupState}
                  onCheckedChange={(checked) => apply(keys, checked === true)}
                  aria-label={`${count === keys.length ? labels.clearGroup : labels.selectGroup} — ${group.label}`}
                />
              )}
              <Label htmlFor={readOnly ? undefined : groupId} className="font-bold">
                {group.label}
              </Label>
              <span
                className={cn(
                  "ms-auto rounded-full px-2 py-0.5 text-xs tabular-nums",
                  count > 0 ? "bg-primary text-primary-foreground" : "bg-[var(--brand-cream)] text-muted-foreground"
                )}
              >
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
                  <div key={permission.key} className="flex items-start gap-2">
                    <Checkbox
                      id={itemId}
                      checked={isChecked}
                      disabled={readOnly}
                      onCheckedChange={(checked) => apply([permission.key], checked === true)}
                    />
                    <Label htmlFor={itemId} className={cn("font-normal", isChecked && "font-medium")}>
                      <span className="flex flex-col gap-0.5">
                        {permission.label}
                        {!readOnly && permission.implies && (
                          <span className="text-xs font-normal text-muted-foreground">
                            {labels.requires(labelOf.get(permission.implies) ?? permission.implies)}
                          </span>
                        )}
                        {!readOnly && permission.hint && (
                          <span className="text-xs font-normal text-muted-foreground">{permission.hint}</span>
                        )}
                      </span>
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
