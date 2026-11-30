/**
 * @component DataTableToolbar
 * @feature shared
 * @purpose Toolbar above a table: search box, feature-provided filters, and actions.
 * @props search ({ value, onChange, placeholder }), filters (ReactNode), actions (ReactNode).
 * @rules Search is controlled by the caller (debouncing / API query live in feature hooks).
 *        Filter controls are provided by the feature; no domain filters are defined here.
 * @uses Input
 * @used-by DataTable
 */
import { SearchIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Input } from "@/components/ui/input"
import { sharedLabels } from "@/shared/labels"

export type DataTableSearch = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function DataTableToolbar({
  search,
  filters,
  actions,
}: {
  search?: DataTableSearch
  filters?: ReactNode
  actions?: ReactNode
}) {
  if (!search && !filters && !actions) return null

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {search && (
          <div className="relative w-full sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search.value}
              onChange={(event) => search.onChange(event.target.value)}
              placeholder={search.placeholder ?? sharedLabels.table.searchPlaceholder}
              aria-label={search.placeholder ?? sharedLabels.table.searchPlaceholder}
              className="ps-8"
            />
          </div>
        )}
        {filters}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
