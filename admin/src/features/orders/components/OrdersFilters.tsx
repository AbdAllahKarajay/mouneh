/**
 * @component OrdersFilters
 * @feature orders
 * @purpose Filter and sort controls for the unified orders table: status, payment, type,
 *          grandma, scheduled, gift, creation date range, sort, customer chip, reset.
 * @props query (current OrdersQuery), onChange(update), onReset, hasFilters.
 * @rules - Exactly the Swagger GET /admin/orders params; all combine server-side.
 *        - Grandma filter only for admins with grandmas.view (its list is Part A data).
 *        - Date range filters the order creation date (`date_from` / `date_to`).
 * @uses DataTableFilterSelect, Input, Button, Badge, useGrandmaOptions, usePermission
 * @used-by OrdersPage
 */
import { FilterXIcon, XIcon } from "lucide-react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { orderStatusLabels, orderTypeLabels, ordersLabels, paymentStatusLabels } from "@/features/orders/labels"
import { useGrandmaOptions } from "@/features/orders/hooks/useGrandmaOptions"
import { ORDERS_SORTS, type OrdersFilterUpdate } from "@/features/orders/hooks/useOrdersQueryParams"
import type { OrdersQuery, OrdersSort } from "@/features/orders/types/order-api.types"
import {
  ORDER_STATUSES,
  ORDER_TYPES,
  PAYMENT_STATUSES,
  type OrderStatus,
  type OrderType,
  type PaymentStatus,
} from "@/features/orders/types/order.types"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { usePermission } from "@/shared/hooks/usePermission"

const f = ordersLabels.filters

const typeOptions = ORDER_TYPES.map((value) => ({ value, label: orderTypeLabels[value] }))
const statusOptions = ORDER_STATUSES.map((value) => ({ value, label: orderStatusLabels[value] }))
const paymentOptions = PAYMENT_STATUSES.map((value) => ({ value, label: paymentStatusLabels[value] }))
const sortOptions = ORDERS_SORTS.map((value) => ({ value, label: f.sorts[value] }))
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
}: {
  query: OrdersQuery
  onChange: (update: OrdersFilterUpdate) => void
  onReset: () => void
  hasFilters: boolean
}) {
  const { can } = usePermission()
  const canFilterGrandma = can(PERMISSIONS.grandmasView)
  const grandmas = useGrandmaOptions(canFilterGrandma)
  const grandmaOptions = (grandmas.data ?? []).map((g) => ({ value: g.id, label: g.name }))

  return (
    <>
      {query.customer_id && (
        <Badge variant="secondary" className="h-8 gap-1.5 ps-3 pe-1 text-sm font-normal">
          {f.customerFilter}
          <Button variant="ghost" size="icon-xs" aria-label={f.clearCustomer} onClick={() => onChange({ customer_id: undefined })}>
            <XIcon />
          </Button>
        </Badge>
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
        className="w-full sm:w-40"
        onChange={(value) => onChange({ payment_status: value as PaymentStatus | undefined })}
      />
      <DataTableFilterSelect
        label={f.type}
        value={query.order_type}
        options={typeOptions}
        allLabel={ordersLabels.all}
        onChange={(value) => onChange({ order_type: value as OrderType | undefined })}
      />
      {canFilterGrandma && (
        <DataTableFilterSelect
          label={f.grandma}
          value={query.grandma_id}
          options={grandmaOptions}
          allLabel={ordersLabels.all}
          className="w-full sm:w-40"
          onChange={(value) => onChange({ grandma_id: value })}
        />
      )}
      <DataTableFilterSelect
        label={f.scheduled}
        value={fromBool(query.is_scheduled)}
        options={yesNoOptions}
        allLabel={ordersLabels.all}
        className="w-full sm:w-32"
        onChange={(value) => onChange({ is_scheduled: toBool(value) })}
      />
      <DataTableFilterSelect
        label={f.gift}
        value={fromBool(query.is_gift)}
        options={yesNoOptions}
        allLabel={ordersLabels.all}
        className="w-full sm:w-32"
        onChange={(value) => onChange({ is_gift: toBool(value) })}
      />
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
      <DataTableFilterSelect
        label={f.sort}
        value={query.sort}
        options={sortOptions}
        className="w-full sm:w-44"
        onChange={(value) => onChange({ sort: (value as OrdersSort | undefined) ?? "created_at_desc" })}
      />
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <FilterXIcon />
          {f.reset}
        </Button>
      )}
    </>
  )
}
