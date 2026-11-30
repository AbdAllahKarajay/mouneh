/**
 * @component CustomerOrdersSection, CustomerSubscriptionsSection
 * @feature customers
 * @purpose The customer's order history and subscriptions inside the profile, each paged
 *          server-side (5 per page) with a link to the full filtered list (Contract C5).
 * @props customerId.
 * @data useCustomerOrders / useCustomerSubscriptions (GET /admin/orders?customer_id=,
 *       GET /admin/subscriptions?customer_id=).
 * @rules - Rendered only for admins with customers.view_orders_subscriptions (the page decides).
 *        - The Backend also requires orders.view / subscriptions.view for these lists (§12 Q8):
 *          a 403 is shown as the section's error state.
 *        - Order rows link to the order only when the admin has orders.view; the "all" links
 *          need orders.view / subscriptions.view too.
 * @uses DataTable, order display badges, SubscriptionStatusBadge, usePermission, Card
 * @used-by CustomerProfilePage
 */
import { RepeatIcon, ShoppingBagIcon } from "lucide-react"
import { useMemo, type ReactNode } from "react"
import { Link } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { customerOrdersPath, customerSubscriptionsPath, orderDetailsPath } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SubscriptionStatusBadge } from "@/features/customers/components/AccountStatusBadge"
import {
  PROFILE_LIST_PAGE_SIZE,
  useCustomerOrders,
  useCustomerSubscriptions,
} from "@/features/customers/hooks/useCustomerProfile"
import { customersLabels } from "@/features/customers/labels"
import type { CustomerOrder, CustomerSubscription } from "@/features/customers/types/customer.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { usePermission } from "@/shared/hooks/usePermission"
import { displayValue, formatDate, formatDateTime } from "@/shared/lib/format/date"
import { formatAmount } from "@/shared/lib/format/number"
import { OrderStatusBadge, PaymentStatusBadge } from "@/shared/order-display/OrderStatusBadges"
import { OrderTypeBadge } from "@/shared/order-display/OrderTypeIndicators"

const P = customersLabels.profile
const C = customersLabels.columns
const orderCol = createDataTableColumnHelper<CustomerOrder>()
const subCol = createDataTableColumnHelper<CustomerSubscription>()

function SectionCard({ title, icon, action, children }: { title: string; icon: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export function CustomerOrdersSection({ customerId }: { customerId: string }) {
  const { can } = usePermission()
  const canOpen = can(PERMISSIONS.ordersView)
  const list = useCustomerOrders(customerId)

  const columns = useMemo(
    () =>
      orderCol.columns([
        orderCol.accessor("id", {
          header: C.orderNumber,
          enableSorting: false,
          cell: ({ getValue }) =>
            canOpen ? (
              <Link to={orderDetailsPath(getValue())} className="font-medium text-primary hover:underline">
                #{getValue()}
              </Link>
            ) : (
              <span className="font-medium">#{getValue()}</span>
            ),
        }),
        orderCol.accessor("order_type", {
          header: C.type,
          enableSorting: false,
          cell: ({ getValue }) => <OrderTypeBadge orderType={getValue()} />,
        }),
        orderCol.accessor("grandma_name", { header: C.grandma, enableSorting: false }),
        orderCol.accessor("created_at", {
          header: C.date,
          enableSorting: false,
          cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDateTime(getValue())}</span>,
        }),
        orderCol.accessor("total_amount", {
          header: C.total,
          enableSorting: false,
          cell: ({ getValue }) => <span className="tabular-nums">{formatAmount(getValue())}</span>,
        }),
        orderCol.accessor("payment_status", {
          header: C.payment,
          enableSorting: false,
          cell: ({ getValue }) => <PaymentStatusBadge status={getValue()} />,
        }),
        orderCol.accessor("status", {
          header: C.status,
          enableSorting: false,
          cell: ({ getValue }) => <OrderStatusBadge status={getValue()} />,
        }),
      ]),
    [canOpen]
  )

  return (
    <SectionCard
      title={P.orders}
      icon={<ShoppingBagIcon className="size-4 text-primary" aria-hidden="true" />}
      action={
        canOpen ? (
          <Button asChild variant="outline" size="sm">
            <Link to={customerOrdersPath(customerId)}>{P.allOrders}</Link>
          </Button>
        ) : undefined
      }
    >
      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        getRowId={(order) => order.id}
        isLoading={list.isLoading && !list.data}
        error={list.error ? { description: list.error.message } : null}
        onRetry={list.refetch}
        isRetrying={list.isRetrying}
        emptyIcon={ShoppingBagIcon}
        emptyTitle={P.noOrders}
        pagination={
          list.data && list.data.meta.total > PROFILE_LIST_PAGE_SIZE
            ? { page: list.data.meta.page, pageSize: PROFILE_LIST_PAGE_SIZE, total: list.data.meta.total, onPageChange: list.setPage }
            : undefined
        }
      />
    </SectionCard>
  )
}

export function CustomerSubscriptionsSection({ customerId }: { customerId: string }) {
  const { can } = usePermission()
  const canOpenAll = can(PERMISSIONS.subscriptionsView)
  const list = useCustomerSubscriptions(customerId)

  const columns = useMemo(
    () =>
      subCol.columns([
        subCol.accessor("id", {
          header: C.subscription,
          enableSorting: false,
          cell: ({ getValue }) => <span className="font-medium">#{getValue()}</span>,
        }),
        subCol.accessor("plan_name", { header: C.plan, enableSorting: false, cell: ({ getValue }) => displayValue(getValue()) }),
        subCol.accessor("grandma_name", { header: C.grandma, enableSorting: false, cell: ({ getValue }) => displayValue(getValue()) }),
        subCol.display({
          id: "period",
          header: C.period,
          cell: ({ row }) => (
            <span className="whitespace-nowrap">
              {formatDate(row.original.start_date)} – {formatDate(row.original.end_date)}
            </span>
          ),
        }),
        subCol.accessor("total_price", {
          header: C.price,
          enableSorting: false,
          cell: ({ getValue }) => <span className="tabular-nums">{formatAmount(getValue())}</span>,
        }),
        subCol.accessor("status", {
          header: C.subscriptionStatus,
          enableSorting: false,
          cell: ({ getValue }) => <SubscriptionStatusBadge status={getValue()} />,
        }),
      ]),
    []
  )

  return (
    <SectionCard
      title={P.subscriptions}
      icon={<RepeatIcon className="size-4 text-primary" aria-hidden="true" />}
      action={
        canOpenAll ? (
          <Button asChild variant="outline" size="sm">
            <Link to={customerSubscriptionsPath(customerId)}>{P.allSubscriptions}</Link>
          </Button>
        ) : undefined
      }
    >
      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        getRowId={(subscription) => subscription.id}
        isLoading={list.isLoading && !list.data}
        error={list.error ? { description: list.error.message } : null}
        onRetry={list.refetch}
        isRetrying={list.isRetrying}
        emptyIcon={RepeatIcon}
        emptyTitle={P.noSubscriptions}
        pagination={
          list.data && list.data.meta.total > PROFILE_LIST_PAGE_SIZE
            ? { page: list.data.meta.page, pageSize: PROFILE_LIST_PAGE_SIZE, total: list.data.meta.total, onPageChange: list.setPage }
            : undefined
        }
      />
    </SectionCard>
  )
}
