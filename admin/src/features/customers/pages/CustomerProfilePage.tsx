/**
 * @page CustomerProfilePage
 * @feature customers
 * @purpose Customer profile (concept §21): account data, active addresses, order history and
 *          subscriptions, with links to the full filtered lists (Contract C5).
 * @data useCustomerProfile → customersApi.profile (GET /admin/customers/{id}); history sections
 *       load their own paged lists.
 * @rules - Sections without their permission are not rendered (work split 2026-11-28):
 *          addresses ← customers.view_addresses; orders + subscriptions ←
 *          customers.view_orders_subscriptions. The page itself needs customers.view (route).
 *        - View only.
 * @uses DescriptionList, AccountStatusBadge, CustomerOrdersSection, CustomerSubscriptionsSection,
 *       LoadingState, ErrorState, EmptyState, usePermission
 * @used-by part-b-routes.tsx (/admin/customers/:customerId)
 * @spec concept.md §21 · swagger GET /admin/customers/{customerId}
 */
import { ArrowRightIcon, MapPinIcon, SearchXIcon, UserIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link, useParams } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { ROUTES } from "@/app/router/paths"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AccountStatusBadge } from "@/features/customers/components/AccountStatusBadge"
import {
  CustomerOrdersSection,
  CustomerSubscriptionsSection,
} from "@/features/customers/components/CustomerHistorySections"
import {
  useCustomerHistoryAccess,
  useCustomerOrders,
  useCustomerProfile,
  useCustomerSubscriptions,
} from "@/features/customers/hooks/useCustomerProfile"
import { customersLabels } from "@/features/customers/labels"
import type { CustomerProfile } from "@/features/customers/types/customer.types"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { EmptyState } from "@/shared/components/empty-state/EmptyState"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { usePermission } from "@/shared/hooks/usePermission"
import { displayValue, formatDateTime } from "@/shared/lib/format/date"

const P = customersLabels.profile
const L = customersLabels.list

function InfoCard({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function ProfileContent({ customer }: { customer: CustomerProfile }) {
  const { can } = usePermission()
  const showAddresses = can(PERMISSIONS.customersViewAddresses)
  const history = useCustomerHistoryAccess()

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <InfoCard title={P.info} icon={<UserIcon className="size-4 text-primary" aria-hidden="true" />}>
        <DescriptionList
          items={[
            { label: L.name, value: customer.name },
            { label: L.phone, value: <span dir="ltr">{customer.phone}</span> },
            { label: L.createdAt, value: formatDateTime(customer.created_at) },
            { label: L.status, value: <AccountStatusBadge status={customer.status} /> },
          ]}
        />
      </InfoCard>

      {showAddresses && (
        <InfoCard title={P.addresses} icon={<MapPinIcon className="size-4 text-primary" aria-hidden="true" />}>
          {customer.addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">{P.noAddresses}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {customer.addresses.map((address) => (
                <li key={address.id} className="rounded-md border p-3">
                  {address.is_default && (
                    <Badge variant="secondary" className="mb-2">
                      {P.defaultAddress}
                    </Badge>
                  )}
                  <DescriptionList
                    items={[
                      { label: P.zone, value: displayValue(address.zone_name) },
                      { label: P.address, value: `${address.city}، ${address.street}` },
                      { label: P.accessDetails, value: address.access_details, hidden: !address.access_details },
                      { label: P.addressPhone, value: <span dir="ltr">{address.phone}</span> },
                    ]}
                  />
                </li>
              ))}
            </ul>
          )}
        </InfoCard>
      )}

      {history.orders && <CustomerOrdersSection customerId={customer.id} />}
      {history.subscriptions && <CustomerSubscriptionsSection customerId={customer.id} />}
    </div>
  )
}

/** Starts the history requests next to the profile request (no waterfall); renders nothing. */
function HistoryPreload({ customerId }: { customerId: string }) {
  useCustomerOrders(customerId)
  useCustomerSubscriptions(customerId)
  return null
}

export function CustomerProfilePage() {
  const { customerId } = useParams<{ customerId: string }>()
  const { data, error, isLoading, isRetrying, refetch } = useCustomerProfile(customerId)

  let content
  if (data && !error) {
    content = <ProfileContent customer={data} />
  } else if (isLoading) {
    content = <LoadingState className="min-h-64" />
  } else if (error?.kind === "not_found") {
    content = <EmptyState icon={SearchXIcon} title={P.notFoundTitle} description={P.notFoundDescription} />
  } else if (error) {
    content = <ErrorState kind={error.kind} description={error.message} onRetry={refetch} isRetrying={isRetrying} />
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <Button asChild variant="ghost" size="sm" className="self-start">
        <Link to={ROUTES.customers}>
          <ArrowRightIcon className="ltr:rotate-180" />
          {P.back}
        </Link>
      </Button>
      {customerId && <HistoryPreload customerId={customerId} />}
      {content}
    </div>
  )
}
