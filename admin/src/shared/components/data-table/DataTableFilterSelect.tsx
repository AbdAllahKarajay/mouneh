/**
 * @component DataTableFilterSelect
 * @feature shared
 * @purpose Compact select for table toolbars with an "all" option (clears the filter).
 * @props label (accessible + placeholder), value (undefined = all), options, onChange,
 *        allLabel (omit it for a select that always has a value, e.g. sort),
 *        showLabel (false when a visible field label already sits above it, e.g. in a filter sheet).
 * @rules Generic: options come from the feature; no domain values here.
 * @uses Select
 * @used-by feature filter bars (OrdersFilters, ...)
 */
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { SelectOption } from "@/shared/components/form-fields/SelectField"

const ALL = "__all__"

type DataTableFilterSelectProps = {
  label: string
  value: string | undefined
  options: readonly SelectOption[]
  onChange: (value: string | undefined) => void
  allLabel?: string
  showLabel?: boolean
  className?: string
}

export function DataTableFilterSelect({
  label,
  value,
  options,
  onChange,
  allLabel,
  showLabel = true,
  className,
}: DataTableFilterSelectProps) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) => onChange(next === ALL ? undefined : next)}
    >
      <SelectTrigger size="sm" aria-label={label} className={className ?? "w-full sm:w-40"}>
        {showLabel && <span className="text-muted-foreground">{label}:</span>}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {allLabel !== undefined && <SelectItem value={ALL}>{allLabel}</SelectItem>}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
