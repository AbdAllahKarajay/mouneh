/**
 * @component OrdersFilters
 * @feature orders
 * @purpose Filter controls for the unified orders table (type, status, payment, scheduled,
 *          gift, date range, customer chip, reset). All filters combine.
 * @props query (current OrdersQuery), onChange(update), onReset, hasFilters,
 *        hidden (filters fixed by a filtered view are not shown).
 * @rules Grandma filter is pending: grandma list belongs to Part A (needs an agreed endpoint).
 *        Date range filters the order creation date (`date_from` / `date_to`) per contract.
 * @uses DataTableFilterSelect, Input, Button, Badge
 * @used-by OrdersPage
 */
import { FilterXIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  orderStatusLabels,
  orderTypeLabels,
  ordersLabels,
  paymentStatusLabels,
} from "@/features/orders/labels"
import type { OrdersFilterUpdate } from "@/features/orders/hooks/useOrdersQueryParams"
import type { OrdersQuery } from "@/features/orders/types/order-api.types"
import {
  ORDER_STATUSES,
  ORDER_TYPES,
  PAYMENT_STATUSES,
  type OrderStatus,
  type OrderType,
  type PaymentStatus,
} from "@/features/orders/types/order.types"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"

const f = ordersLabels.filters

const typeOptions = ORDER_TYPES.map((value) => ({ value, label: orderTypeLabels[value] }))
const statusOptions = ORDER_STATUSES.map((value) => ({ value, label: orderStatusLabels[value] }))
const paymentOptions = PAYMENT_STATUSES.map((value) => ({ value, label: paymentStatusLabels[value] }))
const yesNoOptions = [
  { value: "true", label: ordersLabels.yes },
  { value: "false", label: ordersLabels.no },
]

function toBool(value: string | undefined) {
  return value === undefined ? undefined : value === "true"
}

function fromBool(value: boolean | undefined) {
  return value === undefined ? undefined : String(value)
}

export function OrdersFilters({
  query,
  onChange,
  onReset,
  hasFilters,
  hidden = [],
}: {
  query: OrdersQuery
  onChange: (update: OrdersFilterUpdate) => void
  onReset: () => void
  hasFilters: boolean
  hidden?: readonly (keyof OrdersQuery)[]
}) {
  const show = (key: keyof OrdersQuery) => !hidden.includes(key)
  return (
    <>
      {query.customer_id && (
        <Badge variant="secondary" className="h-8 gap-1.5 ps-3 pe-1 text-sm font-normal">
          {f.customerFilter}
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={f.clearCustomer}
            onClick={() => onChange({ customer_id: undefined })}
          >
            <XIcon />
          </Button>
        </Badge>
      )}
      {show("order_type") && (
        <DataTableFilterSelect
          label={f.type}
          value={query.order_type}
          options={typeOptions}
          allLabel={ordersLabels.all}
          onChange={(value) => onChange({ order_type: value as OrderType | undefined })}
        />
      )}
      <DataTableFilterSelect
        label={f.status}
        value={query.status}
        options={statusOptions}
        allLabel={ordersLabels.all}
        className="w-full sm:w-48"
        onChange={(value) => onChange({ status: value as OrderStatus | undefined })}
      />
      <DataTableFilterSelect
        label={f.paymentStatus}
        value={query.payment_status}
        options={paymentOptions}
        allLabel={ordersLabels.all}
        className="w-full sm:w-44"
        onChange={(value) => onChange({ payment_status: value as PaymentStatus | undefined })}
      />
      {show("is_scheduled") && (
        <DataTableFilterSelect
          label={f.scheduled}
          value={fromBool(query.is_scheduled)}
          options={yesNoOptions}
          allLabel={ordersLabels.all}
          className="w-full sm:w-36"
          onChange={(value) => onChange({ is_scheduled: toBool(value) })}
        />
      )}
      {show("is_gift") && (
        <DataTableFilterSelect
          label={f.gift}
          value={fromBool(query.is_gift)}
          options={yesNoOptions}
          allLabel={ordersLabels.all}
          className="w-full sm:w-36"
          onChange={(value) => onChange({ is_gift: toBool(value) })}
        />
      )}
      <div className="flex items-center gap-2">
        <Input
          type="date"
          aria-label={f.dateFrom}
          title={f.dateFrom}
          className="h-8 w-full sm:w-38"
          value={query.date_from ?? ""}
          max={query.date_to}
          onChange={(event) => onChange({ date_from: event.target.value || undefined })}
        />
        <span className="text-muted-foreground">–</span>
        <Input
          type="date"
          aria-label={f.dateTo}
          title={f.dateTo}
          className="h-8 w-full sm:w-38"
          value={query.date_to ?? ""}
          min={query.date_from}
          onChange={(event) => onChange({ date_to: event.target.value || undefined })}
        />
      </div>
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <FilterXIcon />
          {f.reset}
        </Button>
      )}
    </>
  )
}
