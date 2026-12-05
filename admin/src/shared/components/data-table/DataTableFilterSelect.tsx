/**
 * @component DataTableFilterSelect
 * @feature shared
 * @purpose Compact select for table toolbars with an "all" option (clears the filter).
 * @props label (accessible + placeholder), value (undefined = all), options, onChange,
 *        allLabel (omit it for a select that always has a value, e.g. sort),
 *        showLabel (false when a visible field label already sits above it, e.g. in a filter sheet).
 * @rules Generic: options come from the feature; no domain values here.
 *        One steady size for every toolbar filter (full width on phones, 224px from sm): a long value never
 *        grows or wraps the box, it ends in «…» (index.css) and the full «label: value» is the trigger's title.
 *        The visible label never shrinks; only the value gives way. Default height (40px) like the search box and
 *        the toolbar buttons, so a filter row lines up.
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
  const current = value === undefined ? allLabel : options.find((option) => option.value === value)?.label
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) => onChange(next === ALL ? undefined : next)}
    >
      <SelectTrigger
        aria-label={label}
        title={current ? `${label}: ${current}` : label}
        className={className ?? "w-full sm:w-56"}
      >
        {showLabel && <span className="shrink-0 whitespace-nowrap text-muted-foreground">{label}:</span>}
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
