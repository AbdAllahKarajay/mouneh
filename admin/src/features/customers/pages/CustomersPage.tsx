/**
 * @page CustomersPage
 * @feature customers
 * @purpose Customers list (concept §21): name, phone, account creation date, account status,
 *          server-side search (name or phone) and pagination; each row opens the profile.
 * @data useCustomers → customersApi.list (GET /admin/customers).
 * @rules - View only (no customer editing in the dashboard).
 *        - Orders / subscriptions counts are not shown: the API does not return them (§12 Q8).
 * @uses DataTable, DataTableRowActions, AccountStatusBadge
 * @used-by part-b-routes.tsx (/admin/customers)
 * @spec concept.md §21 · swagger GET /admin/customers
 */
import { ContactRoundIcon, EyeIcon, SearchXIcon } from "lucide-react"
import { useMemo } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customerDetailsPath } from "@/app/router/paths"
import { AccountStatusBadge } from "@/features/customers/components/AccountStatusBadge"
import { useCustomers } from "@/features/customers/hooks/useCustomers"
import { customersLabels } from "@/features/customers/labels"
import type { CustomerListItem } from "@/features/customers/types/customer.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableRowActions } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { PAGE_SIZES } from "@/shared/hooks/useListParams"
import { formatDateTime } from "@/shared/lib/format/date"

const L = customersLabels.list
const col = createDataTableColumnHelper<CustomerListItem>()

export function CustomersPage() {
  const navigate = useNavigate()
  const list = useCustomers()

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("name", {
          header: L.name,
          enableSorting: false,
          cell: ({ row }) => (
            <Link to={customerDetailsPath(row.original.id)} className="font-medium text-primary underline-offset-4 hover:underline">
              {row.original.name}
            </Link>
          ),
        }),
        col.accessor("phone", {
          header: L.phone,
          enableSorting: false,
          cell: ({ getValue }) => <span dir="ltr">{getValue()}</span>,
        }),
        col.accessor("created_at", {
          header: L.createdAt,
          enableSorting: false,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDateTime(getValue())}</span>,
        }),
        col.accessor("status", {
          header: L.status,
          enableSorting: false,
          cell: ({ getValue }) => <AccountStatusBadge status={getValue()} />,
        }),
        col.display({
          id: "actions",
          header: () => <span className="sr-only">{L.viewProfile}</span>,
          cell: ({ row }) => (
            <DataTableRowActions
              actions={[{ label: L.viewProfile, icon: EyeIcon, onSelect: () => navigate(customerDetailsPath(row.original.id)) }]}
            />
          ),
        }),
      ]),
    [navigate]
  )

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        getRowId={(customer) => customer.id}
        onRowIntent={(customer) => list.prefetchProfile(customer.id)}
        isLoading={list.isLoading}
        isFetching={list.isFetching}
        error={list.error}
        onRetry={list.refetch}
        isRetrying={list.isRetrying}
        emptyIcon={list.hasSearch ? SearchXIcon : ContactRoundIcon}
        emptyTitle={list.hasSearch ? L.emptySearchTitle : L.emptyTitle}
        emptyDescription={list.hasSearch ? L.emptySearchDescription : undefined}
        search={{ ...list.search, placeholder: L.searchPlaceholder }}
        pagination={
          list.data
            ? {
                page: list.query.page,
                pageSize: list.query.limit,
                total: list.data.meta.total,
                onPageChange: list.setPage,
                onPageSizeChange: list.setLimit,
                pageSizeOptions: PAGE_SIZES,
              }
            : undefined
        }
      />
    </div>
  )
}
