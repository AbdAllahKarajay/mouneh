/**
 * @page SubscriptionDetailsPage
 * @feature my-subscriptions
 * @purpose One subscription: dates, progress, every delivery with its status, box, address, payment, cancellation request.
 * @rules - Not designed in Figma: opened by «عرض التفاصيل», built from the order-details cards (ظ1).
 *        - Cancellation is a request reviewed by the admin: only for an active subscription without a pending request.
 * @data GET /subscriptions/{id}, POST /subscriptions/{id}/cancellation-requests
 * @used-by router (/account/subscriptions/:subscriptionId)
 * @spec concept §3.9-د, §6 · swagger Subscription, SubscriptionCancellationRequest
 */
import { useId, useState, type ReactNode } from "react"
import { ArrowRight, CalendarDays, CircleX, Package, ShoppingBasket, Truck, Wallet, type LucideIcon } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { ASSETS } from "@/lib/assets"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { toApiError } from "@/shared/api"
import { dayOf, formatDay, formatMoney, formatNumericDay, timeOf } from "@/shared/lib/format"
import type { Subscription } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { DialogButton, IconDialog } from "@/shared/ui/IconDialog"
import { QueryGate } from "@/shared/ui/QueryGate"
import { useRequestCancellation, useSubscription } from "../api"
import { DeliveryBadge, SubscriptionBadge, SubscriptionDates, SubscriptionProgress } from "../components/SubscriptionParts"
import { DETAILS_LABELS as L, PLAN_TYPE_LABELS } from "../labels"

export function SubscriptionDetailsPage() {
  const { subscriptionId = "" } = useParams()
  const query = useSubscription(subscriptionId)
  const notFound = query.isError && toApiError(query.error).status === 404
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 text-[22px] leading-none font-bold text-brand-burgundy">
          <Package className="size-7" strokeWidth={1.5} aria-hidden="true" />
          {L.title}
        </h1>
        <Link
          to="/account/subscriptions"
          className="flex items-center gap-2 rounded-sm text-sm font-light text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
          {L.back}
        </Link>
      </div>
      <div className="mt-3.5">
        {notFound ? (
          <FormAlert>{L.notFound}</FormAlert>
        ) : (
          <QueryGate queries={[query]}>{() => query.data && <Details subscription={query.data} />}</QueryGate>
        )}
      </div>
    </>
  )
}

function Details({ subscription: s }: { subscription: Subscription }) {
  const [cancelling, setCancelling] = useState(false)
  const pending = s.cancellation_requests?.some((r) => r.status === "pending") ?? false
  return (
    <div className="flex flex-col gap-[13px]">
      <section className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-4 sm:px-[18px] sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl leading-tight font-bold text-brand-burgundy">{s.plan.name}</h2>
            <p className="mt-2.5 text-base leading-none font-light text-(--b-text-subtle)">{PLAN_TYPE_LABELS[s.plan.plan_type]}</p>
          </div>
          <SubscriptionBadge status={s.status} />
        </div>
        <div className="mt-4 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
          <img
            src={s.plan.image_url ?? s.plan.box.images[0]?.image_url ?? ASSETS.subscriptionBox}
            alt=""
            className="h-40 w-full shrink-0 rounded-[12px] bg-brand-sand object-cover sm:h-[125px] sm:w-[174px]"
          />
          <SubscriptionDates subscription={s} details={s} />
        </div>
        <div className="mt-4">
          <SubscriptionProgress subscription={s} />
        </div>
      </section>

      <div className="grid items-start gap-x-4 gap-y-[13px] xl:grid-cols-[minmax(0,617fr)_minmax(0,426fr)]">
        <Deliveries subscription={s} />
        <div className="flex min-w-0 flex-col gap-[13px]">
          <InfoCards subscription={s} />
        </div>
      </div>

      {s.status === "pending_payment" && (
        <Link className="self-start font-bold text-brand-burgundy underline" to={ROUTES.subscriptionPayment(String(s.plan.id), String(s.id))}>متابعة الدفع</Link>
      )}
      {(s.status === "active" || s.status === "pending_payment") && (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => setCancelling(true)}
            className="h-10 rounded-full border border-brand-burgundy px-6 text-base leading-none font-light text-brand-burgundy outline-none hover:bg-brand-burgundy/5 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-50"
          >
            {L.cancel}
          </button>
          {pending && <p className="text-xs font-light text-(--b-text-subtle)">{L.cancelPending}</p>}
        </div>
      )}
      <IconDialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        icon={CircleX}
        tone="burgundy"
        title={L.dialog.title}
        description={
          <>
            <p className="text-lg text-brand-ink">{L.dialog.question(s.plan.name)}</p>
            <p>{L.dialog.warning}</p>
          </>
        }
      >
        <CancelForm id={s.id} onClose={() => setCancelling(false)} />
      </IconDialog>
    </div>
  )
}

function Card({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-[18px]">
      <h2 className="flex items-center gap-3 text-lg leading-tight font-normal text-brand-burgundy">
        <Icon className="size-6 shrink-0" strokeWidth={1.6} aria-hidden="true" />
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Row({ label, ltr, children }: { label: string; ltr?: boolean; children: ReactNode }) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-4 py-1.5 text-sm">
      <dt className="shrink-0 font-light text-(--b-text-subtle)">{label}</dt>
      <dd dir={ltr ? "ltr" : undefined} className="min-w-0 text-end font-normal wrap-anywhere">
        {children}
      </dd>
    </div>
  )
}

function Deliveries({ subscription: s }: { subscription: Subscription }) {
  const deliveries = [...(s.deliveries ?? [])].sort((a, b) => a.delivery_date.localeCompare(b.delivery_date))
  return (
    <Card icon={CalendarDays} title={L.deliveries}>
      {deliveries.length === 0 ? (
        <p className="py-4 text-sm font-light text-(--b-text-soft)">{L.noDeliveries}</p>
      ) : (
        <ol>
          {deliveries.map((d, i) => (
            <li key={d.id} className="relative flex items-center gap-3.5 pb-4 last:pb-0">
              {i < deliveries.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn("absolute start-[17px] top-9 bottom-0 w-0.5", d.status === "delivered" ? "bg-brand-olive" : "bg-(--b-stroke)")}
                />
              )}
              <span
                className={cn(
                  "relative grid size-9 shrink-0 place-items-center rounded-full text-sm leading-none",
                  d.status === "delivered"
                    ? "bg-brand-olive text-brand-cream"
                    : d.status === "preparing"
                      ? "bg-brand-burgundy text-brand-cream"
                      : "border border-(--b-stroke) bg-brand-cream text-(--b-text-subtle)",
                )}
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base leading-tight font-light">{L.deliveryNumber(i + 1)}</p>
                <p className="mt-1.5 text-sm leading-none font-light text-(--b-text-subtle)">{formatDay(d.delivery_date)}</p>
              </div>
              <DeliveryBadge status={d.status} />
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}

function InfoCards({ subscription: s }: { subscription: Subscription }) {
  const items = s.plan.box.box?.items ?? []
  const refunded = (s.refunds ?? []).reduce((sum, r) => sum + r.amount, 0)
  const { address } = s
  return (
    <>
      {items.length > 0 && (
        <Card icon={ShoppingBasket} title={L.box}>
          <ul className="flex flex-col gap-3 text-sm font-light">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3">
                <span className="min-w-0">{item.item_name}</span>
                <span className="shrink-0 rounded-[6px] bg-brand-olive/15 px-2 py-1 text-xs leading-none text-brand-olive">× {item.quantity}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Card icon={Truck} title={L.delivery}>
        <dl>
          <Row label={L.grandma}>{s.plan.grandma.name}</Row>
          <Row label={L.address}>
            {[address.city, address.delivery_zone?.name, address.street, address.access_details].filter(Boolean).join("، ")}
          </Row>
          <Row label={L.phone} ltr>
            {address.phone}
          </Row>
        </dl>
      </Card>
      <Card icon={Wallet} title={L.payment}>
        <dl>
          {s.payment_method && <Row label={L.method}>{s.payment_method.name}</Row>}
          <Row label={L.subtotal}>{formatMoney(s.subtotal)}</Row>
          <Row label={L.fee}>{formatMoney(s.fee_amount)}</Row>
          <Row label={L.total}>
            <span className="text-brand-burgundy">{formatMoney(s.total_price)}</span>
          </Row>
          {s.status === "pending_payment" && s.payment_deadline && (
            <Row label={L.deadline}>
              {formatNumericDay(dayOf(s.payment_deadline))} · {timeOf(s.payment_deadline)}
            </Row>
          )}
          {refunded > 0 && <Row label={L.refund}>{formatMoney(refunded)}</Row>}
        </dl>
      </Card>
      {s.cancellation_requests?.map((r) => (
        <Card key={r.id} icon={CircleX} title={L.request.title}>
          <dl>
            <Row label={L.request.date}>{formatNumericDay(dayOf(r.requested_at))}</Row>
            <Row label={L.request.status}>{L.request.statuses[r.status]}</Row>
            {r.reason && <Row label={L.request.reason}>{r.reason}</Row>}
          </dl>
        </Card>
      ))}
    </>
  )
}

function CancelForm({ id, onClose }: { id: Subscription["id"]; onClose: () => void }) {
  const fieldId = useId()
  const request = useRequestCancellation(id)
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const text = reason.trim()
    if (text.length > 1000) return setError(L.dialog.tooLong)
    setError(null)
    request.mutate(text || undefined, {
      onSuccess: onClose,
      onError: (err) => setError(toApiError(err).isConflict ? L.dialog.conflict : L.dialog.error),
    })
  }

  return (
    <form noValidate onSubmit={submit}>
      <label htmlFor={fieldId} className="text-base leading-none font-normal">
        {L.dialog.reason} <span className="font-light text-(--b-text-subtle)">{L.dialog.optional}</span>
      </label>
      <textarea
        id={fieldId}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder={L.dialog.placeholder}
        className="mt-2 min-h-[94px] w-full resize-y rounded-[10px] border border-(--b-stroke) bg-(--b-surface) px-3.5 py-3 text-base leading-snug font-light outline-none placeholder:text-(--b-text-subtle)/70 focus:border-brand-orange"
      />
      {error && <FormAlert className="mt-3">{error}</FormAlert>}
      <div className="mt-5 flex gap-3">
        <DialogButton type="submit" loading={request.isPending}>
          {L.dialog.confirm}
        </DialogButton>
        <DialogButton variant="outline" onClick={onClose}>
          {L.dialog.back}
        </DialogButton>
      </div>
    </form>
  )
}
