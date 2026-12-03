import { ArrowRightIcon } from "lucide-react"
import { useCallback, useState } from "react"
import { Link, useLocation, useParams } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { customerSubscriptionsPath, ROUTES } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CancellationTable } from "@/features/subscriptions/components/CancellationTable"
import { DeliveryTable } from "@/features/subscriptions/components/DeliveryTable"
import { CancellationReviewDialog, SubscriptionRefundDialog } from "@/features/subscriptions/components/SubscriptionRefundDialog"
import { useSubscription } from "@/features/subscriptions/hooks/useSubscriptions"
import { paymentStatuses, planTypes, subscriptionLabels as L, subscriptionStatuses } from "@/features/subscriptions/labels"
import type { Cancellation, Subscription } from "@/features/subscriptions/types/subscription.types"
import { refundableAmount } from "@/features/subscriptions/validation/subscription.schema"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { usePermission } from "@/shared/hooks/usePermission"
import { formatDate, formatDateTime } from "@/shared/lib/format/date"
import { formatAmount } from "@/shared/lib/format/number"
import { parseId } from "@/shared/lib/url/param-parsers"

function SubscriptionFinance({ subscription, onRefund }: { subscription: Subscription; onRefund?: () => void }) {
  const transactions = subscription.payment_transactions ?? []
  const refunds = subscription.refunds ?? []
  return (
    <Card>
      <CardHeader>
        <CardTitle>{L.record.finance}</CardTitle>
        {onRefund && <CardAction><Button variant="outline" size="sm" onClick={onRefund}>{L.refund.add}</Button></CardAction>}
      </CardHeader>
      <CardContent className="space-y-4">
        <DescriptionList columns={2} items={[
          { label: L.record.subtotal, value: formatAmount(subscription.subtotal) },
          { label: L.record.fees, value: formatAmount(subscription.fee_amount) },
          { label: L.record.total, value: formatAmount(subscription.total_price) },
          { label: L.record.paymentMethod, value: subscription.payment_method?.name ?? "—" },
          { label: L.record.deadline, value: formatDateTime(subscription.payment_deadline), hidden: !subscription.payment_deadline },
        ]} />

        <div className="space-y-2 border-t pt-3">
          <h3 className="text-sm font-semibold">{L.record.transactions}</h3>
          {transactions.length === 0 ? <p className="text-sm text-muted-foreground">{L.record.noTransactions}</p> : (
            <ul className="divide-y rounded-md border">
              {transactions.map((transaction) => (
                <li key={transaction.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm">
                  <StatusBadge {...paymentStatuses[transaction.status]} />
                  <span>{formatAmount(transaction.amount)}</span>
                  <span className="text-muted-foreground">{formatDateTime(transaction.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-2 border-t pt-3">
          <h3 className="text-sm font-semibold">{L.refund.history}</h3>
          {refunds.length === 0 ? <p className="text-sm text-muted-foreground">{L.refund.empty}</p> : (
            <ul className="divide-y rounded-md border">
              {refunds.map((refund) => (
                <li key={refund.id} className="grid gap-1 p-2 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">{formatAmount(refund.amount)}</span>
                    <span className="text-muted-foreground">{formatDateTime(refund.recorded_at)}</span>
                  </div>
                  {refund.reason && <p className="whitespace-pre-wrap wrap-break-word text-muted-foreground">{refund.reason}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function SubscriptionDetails({ id }: { id: string }) {
  const query = useSubscription(id)
  const { can } = usePermission()
  const canWrite = can(PERMISSIONS.subscriptionsUpdateDeliveryStatus)
  const [dialog, setDialog] = useState<{ kind: "refund" } | { kind: "review"; request: Cancellation; approve: boolean } | null>(null)
  const review = useCallback((request: Cancellation, approve: boolean) => setDialog({ kind: "review", request, approve }), [])
  if (query.error) {
    return <ErrorState kind={query.error.kind} description={query.error.message} onRetry={query.refetch} isRetrying={query.isRetrying} />
  }
  const subscription = query.data
  if (!subscription) return <LoadingState />

  const balance = refundableAmount(subscription)
  const canReview = canWrite && subscription.status === "active"
  const address = subscription.address

  return (
    <>
      <header className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold">{L.record.detail} <bdi>#{subscription.id}</bdi></h2>
        <StatusBadge {...subscriptionStatuses[subscription.status]} />
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="grid gap-4">
          <Card>
            <CardHeader><CardTitle>{L.record.id}</CardTitle></CardHeader>
            <CardContent>
              <DescriptionList columns={2} items={[
                { label: L.customer.id, value: <Link to={customerSubscriptionsPath(subscription.customer_id)}
                  className="text-primary underline-offset-4 hover:underline"><bdi>#{subscription.customer_id}</bdi></Link> },
                { label: L.plan.name, value: subscription.plan.name },
                { label: L.plan.type, value: planTypes[subscription.plan.plan_type] },
                { label: L.plan.box, value: subscription.plan.box.name },
                { label: L.plan.grandma, value: subscription.plan.grandma.name },
                { label: L.record.start, value: formatDate(subscription.start_date) },
                { label: L.record.end, value: formatDate(subscription.end_date) },
                { label: L.record.completed, value: subscription.deliveries_done ?? "—" },
                { label: L.record.outstanding, value: subscription.deliveries_remaining ?? "—" },
              ]} />
            </CardContent>
          </Card>
          {address && (
            <Card>
              <CardHeader><CardTitle>{L.record.address}</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p className="wrap-break-word">{[address.city, address.street].filter(Boolean).join("، ") || "—"}</p>
                {address.deleted_at && <p className="text-muted-foreground">{L.record.addressArchived}</p>}
              </CardContent>
            </Card>
          )}
        </div>
        <SubscriptionFinance subscription={subscription}
          onRefund={canWrite && balance !== undefined && balance > 0 ? () => setDialog({ kind: "refund" }) : undefined} />
      </div>

      <Card>
        <CardHeader><CardTitle>{L.delivery.related}</CardTitle></CardHeader>
        <CardContent>
          <DeliveryTable data={subscription.deliveries ?? []} withinSubscription subscriptionActive={subscription.status === "active"} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>{L.cancellations}</CardTitle></CardHeader>
        <CardContent>
          <CancellationTable data={subscription.cancellation_requests ?? []} withinSubscription
            onReview={canReview ? review : undefined} canApprove={balance !== 0} />
        </CardContent>
      </Card>
      {canWrite && dialog?.kind === "refund" && (
        <SubscriptionRefundDialog subscription={subscription} onClose={() => setDialog(null)} />
      )}
      {canWrite && dialog?.kind === "review" && (
        <CancellationReviewDialog subscription={subscription} request={dialog.request} approve={dialog.approve} onClose={() => setDialog(null)} />
      )}
    </>
  )
}

export function SubscriptionDetailsPage() {
  const { subscriptionId } = useParams()
  const { search } = useLocation()
  const id = parseId(subscriptionId ?? "")
  return (
    <>
      <Button asChild size="sm" variant="outline" className="self-start">
        <Link to={{ pathname: ROUTES.subscriptions, search }}><ArrowRightIcon />{L.subscriptions}</Link>
      </Button>
      {id ? <SubscriptionDetails key={id} id={id} /> : <ErrorState description={L.record.missing} />}
    </>
  )
}
