/**
 * @component DataTableRowActions
 * @feature shared
 * @purpose Per-row "⋮" menu listing the actions a feature allows for that row.
 * @props actions: [{ label, onSelect, icon?, disabled?, destructive? }].
 * @rules Renders only the actions it receives. Which actions are available (permissions,
 *        Backend `available actions`) is decided by the feature, never here.
 * @uses DropdownMenu, Button
 * @used-by feature column definitions
 */
import type { LucideIcon } from "lucide-react"
import { EllipsisVerticalIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { sharedLabels } from "@/shared/labels"

export type RowAction = {
  label: string
  onSelect: () => void
  icon?: LucideIcon
  disabled?: boolean
  destructive?: boolean
}

export function DataTableRowActions({ actions }: { actions: readonly RowAction[] }) {
  if (actions.length === 0) return null

  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={sharedLabels.table.rowActions}>
          <EllipsisVerticalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {actions.map(({ label, onSelect, icon: Icon, disabled, destructive }) => (
          <DropdownMenuItem
            key={label}
            onSelect={onSelect}
            disabled={disabled}
            variant={destructive ? "destructive" : "default"}
          >
            {Icon && <Icon />}
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
