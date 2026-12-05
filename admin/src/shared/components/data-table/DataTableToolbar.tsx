/**
 * @component DataTableToolbar
 * @feature shared
 * @purpose Toolbar above a table: search box, feature-provided filters, and actions.
 * @props search ({ value, onChange, placeholder }), filters (ReactNode), actions (ReactNode).
 * @rules Search is controlled by the caller (debouncing / API query live in feature hooks).
 *        Filter controls are provided by the feature; no domain filters are defined here.
 * @look The website SearchField (web components/shared/SearchField): one paper box with a sand stroke, the
 *       borderless input, and a small burgundy search button at its end; the box rings orange on focus. The
 *       browser's own clear «x» is hidden (index.css). Every dashboard list search goes through here, so all
 *       searches look the same.
 *       data-toolbar: every control in the row is 40px (index.css), whatever size a page gives its buttons.
 * @uses Input, Button
 * @used-by DataTable
 */
import { SearchIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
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
    <div data-toolbar="" className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {search && (
          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="flex h-10 w-full items-center gap-1.5 rounded-xl border border-[var(--brand-stroke)] bg-[var(--brand-paper)] ps-1 pe-1.5 transition-[border-color,box-shadow] duration-200 focus-within:border-[var(--brand-orange)] focus-within:ring-3 focus-within:ring-[var(--brand-orange)]/25 sm:max-w-sm"
          >
            <Input
              type="search"
              value={search.value}
              onChange={(event) => search.onChange(event.target.value)}
              placeholder={search.placeholder ?? sharedLabels.table.searchPlaceholder}
              aria-label={search.placeholder ?? sharedLabels.table.searchPlaceholder}
              className="search-bare h-full min-w-0 flex-1 border-0 bg-transparent px-2.5 font-light shadow-none focus-visible:ring-0"
            />
            <Button type="submit" size="icon-sm" aria-label={sharedLabels.table.search} className="size-8 shrink-0 rounded-[8px]">
              <SearchIcon aria-hidden="true" />
            </Button>
          </form>
        )}
        {filters}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
