/**
 * @page CustomerProfilePage
 * @feature customers
 * @purpose Customer profile (concept §21): account data, active addresses, order history and
 *          subscriptions, with links to the full filtered lists (Contract C5).
 * @data useCustomerProfile → customersApi.profile (GET /admin/customers/{id}); history sections
 *       load their own paged lists.
 * @rules - The page and the addresses need customers.view (route). Orders ← orders.view and
 *          subscriptions ← subscriptions.view; a section without its key is not rendered (24 keys, 2026-12-05).
 *        - View only.
 * @layout PageHero (initial, name, since, status, phone) → two columns from xl: history (orders,
 *         subscriptions) and the addresses card. One column below xl.
 * @uses PageHero, SectionCard, DescriptionList, AccountStatusBadge, CustomerOrdersSection, CustomerSubscriptionsSection,
 *       LoadingState, ErrorState, EmptyState
 * @used-by part-b-routes.tsx (/admin/customers/:customerId)
 * @spec concept.md §21 · swagger GET /admin/customers/{customerId}
 */
import { ArrowRightIcon, MapPinIcon, PhoneIcon, SearchXIcon } from "lucide-react"
import { Link, useParams } from "react-router-dom"

import { ROUTES } from "@/app/router/paths"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { PageHero } from "@/shared/components/page-hero/PageHero"
import { SectionCard } from "@/shared/components/section-card/SectionCard"
import { displayValue, formatDate } from "@/shared/lib/format/date"

const P = customersLabels.profile

function Initial({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-16 shrink-0 place-items-center rounded-full border border-[var(--brand-stroke)] bg-[var(--brand-paper)] text-2xl font-bold text-primary sm:size-20 sm:text-3xl"
    >
      {name.trim().charAt(0) || "؟"}
    </span>
  )
}

function ProfileContent({ customer }: { customer: CustomerProfile }) {
  const history = useCustomerHistoryAccess()

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <PageHero
        media={<Initial name={customer.name} />}
        eyebrow={P.since(formatDate(customer.created_at))}
        title={customer.name}
        badges={
          <>
            <AccountStatusBadge status={customer.status} />
            <span className="inline-flex items-center gap-1.5 text-[var(--brand-text-soft)]">
              <PhoneIcon className="size-4 text-primary" aria-hidden="true" />
              <span dir="ltr" className="tabular-nums">
                {customer.phone}
              </span>
            </span>
          </>
        }
      />

      <div className="grid items-start gap-4 md:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]">
        <div className="flex min-w-0 flex-col gap-4 md:gap-5">
          {history.orders && <CustomerOrdersSection customerId={customer.id} />}
          {history.subscriptions && <CustomerSubscriptionsSection customerId={customer.id} />}
        </div>

        <SectionCard title={P.addresses} icon={MapPinIcon} className="min-w-0">
          {customer.addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">{P.noAddresses}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {customer.addresses.map((address) => (
                <li key={address.id} className="rounded-xl border border-[var(--brand-stroke)] bg-[var(--brand-paper)] p-3">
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
        </SectionCard>
      </div>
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
