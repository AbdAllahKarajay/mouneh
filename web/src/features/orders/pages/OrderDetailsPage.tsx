/**
 * @page OrderDetailsPage
 * @feature orders
 * @purpose One order of any type: head row, animated tracking, products and totals, info cards, review and cancel.
 * @rules «إلغاء الطلب» follows can_cancel (disabled with the support note otherwise); «تقييم المنتجات» needs an item with
 *        can_review or an existing review. Both stay visible but disabled, as drawn.
 *        Product pictures load behind a sand block, never the icon first (ProductThumb).
 * @data GET /orders/{id} (refetched every 30 s while open)
 * @realtime The status moves live (useOrderLive, socket /orders); polling stays as a fallback.
 * @used-by router (/account/orders/:orderId)
 * @spec concept §3.9-ج · Figma «تفاصيل طلبي» (عادي، مجدول، شحن، مناسبة، هدية، ملغى)
 */
import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowRight, ShoppingBag, Star, X } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { queryKeys, toApiError } from "@/shared/api"
import { useAuthStore } from "@/shared/auth/auth-store"
import { createPayment, openHostedPayment, paymentErrorMessage } from "@/features/payments/api"
import { usePaymentStatus } from "@/features/payments/usePaymentStatus"
import { dayOf, formatMoney, formatNumericDay } from "@/shared/lib/format"
import type { Id, Order } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { QueryGate } from "@/shared/ui/QueryGate"
import { StatusBadge } from "../components/badges"
import { CancelOrderDialog } from "../components/CancelOrderDialog"
import { InfoCards } from "../components/InfoCards"
import { OrderTracking } from "../components/OrderTracking"
import { ReviewDialog } from "../components/ReviewDialog"
import { SectionTitle } from "../components/SectionTitle"
import { ProductThumb } from "../components/ProductThumb"
import { useOrder, useOrderLive, useProductImages } from "../hooks/queries"
import { DETAILS_LABELS as L, ORDERS_LABELS, typeLabel } from "../labels"
import { OrderDetailsSkeleton } from "../components/OrdersSkeleton"

export function OrderDetailsPage() {
  const { orderId = "" } = useParams()
  const order = useOrder(orderId)
  useOrderLive(orderId)
  const notFound = order.isError && toApiError(order.error).status === 404

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 text-[22px] leading-none font-bold text-brand-burgundy">
          <ShoppingBag className="size-6" strokeWidth={1.6} aria-hidden="true" />
          {L.title}
        </h1>
        <Link
          to="/account/orders"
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
          <QueryGate queries={[order.data ? { ...order, isError: false } : order]} skeleton={<OrderDetailsSkeleton />}>
            {() => order.data && <Details order={order.data} />}
          </QueryGate>
        )}
      </div>
    </>
  )
}

function Details({ order }: { order: Order }) {
  const [dialog, setDialog] = useState<"cancel" | "review" | null>(null)
  const images = useProductImages(order.items.map((i) => i.product_id))
  const canReview = order.items.some((i) => i.can_review || i.review)
  const close = () => setDialog(null)

  return (
    <div className="flex flex-col gap-[13px]">
      <dl className="grid grid-cols-2 gap-y-5 rounded-[20px] border border-(--b-stroke) bg-brand-cream px-3 py-5 sm:grid-cols-4">
        <Head label={ORDERS_LABELS.number}>
          <span dir="ltr" className="text-brand-burgundy">
            #{order.id}
          </span>
        </Head>
        <Head label={L.date}>{formatNumericDay(dayOf(order.created_at))}</Head>
        <Head label={ORDERS_LABELS.type}>{typeLabel(order)}</Head>
        <div className="flex items-center justify-center px-2 sm:border-s sm:border-(--b-stroke)">
          <StatusBadge status={order.status} type={order.order_type} className="min-h-[30px] px-4 text-center text-sm" />
        </div>
      </dl>

      <OrderTracking order={order} />

      <div className="grid items-start gap-x-4 gap-y-[13px] xl:grid-cols-[minmax(0,617fr)_minmax(0,426fr)]">
        <Products order={order} images={images} />
        <InfoCards order={order} />
      </div>
      <ResumePayment key={order.id} order={order} />

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!canReview}
          title={canReview ? undefined : L.reviewUnavailable}
          onClick={() => setDialog("review")}
          className="flex h-10 items-center gap-2 rounded-[10px] bg-brand-burgundy px-5 text-base leading-none font-light text-(--b-on-primary) outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Star className="size-4" aria-hidden="true" />
          {L.review}
        </button>
        <button
          type="button"
          disabled={!order.can_cancel}
          onClick={() => setDialog("cancel")}
          className="flex h-10 items-center gap-2 rounded-full border border-brand-burgundy px-6 text-base leading-none font-light text-brand-burgundy outline-none hover:bg-brand-burgundy/5 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-50"
        >
          {L.cancel}
          <X className="size-4" aria-hidden="true" />
        </button>
        {!order.can_cancel && order.status !== "cancelled" && order.status !== "delivered" && (
          <p className="text-xs font-light text-(--b-text-subtle)">{L.cancelUnavailable}</p>
        )}
      </div>

      <CancelOrderDialog orderId={order.id} open={dialog === "cancel"} onClose={close} />
      <ReviewDialog order={order} images={images} open={dialog === "review"} onClose={close} />
    </div>
  )
}

function ResumePayment({ order }: { order: Order }) {
  const client = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)
  const method = order.payment_method
  const canPay = order.status === "pending" && order.payment_status === "unpaid" && method?.type === "electronic"
  const latest = order.payment_transactions.find((transaction) => transaction.status !== "failed") ?? order.payment_transactions.at(-1)
  const key = queryKeys.orders.one(userId, String(order.id))
  const mutationKey = ["order-payment", userId, String(order.id)]
  const start = useMutation({
    mutationKey,
    retry: false,
    mutationFn: (paymentMethodId: string) => createPayment({ order_id: String(order.id), payment_method_id: paymentMethodId }),
    onSettled: () => client.invalidateQueries({ queryKey: key, exact: true }),
  })
  const transaction = start.data?.transaction ?? latest
  const payment = usePaymentStatus(transaction?.id, canPay && transaction?.status === "pending")
  const status = payment.data ?? transaction
  if (!canPay) return null
  if (status?.status === "succeeded") return <p role="status">تم تأكيد الدفع. <button type="button" className="underline" onClick={() => void client.invalidateQueries({ queryKey: key })}>تحديث الطلب</button></p>
  const pending = status?.status === "pending"

  return (
    <div className="space-y-2">
      {start.isError && <FormAlert>{paymentErrorMessage(start.error)}</FormAlert>}
      {pending && <p role="status">معاملة الدفع قيد الانتظار. {payment.isError && <button type="button" className="underline" onClick={() => void payment.refetch()}>إعادة التحقق</button>}</p>}
      {status?.status === "failed" && <FormAlert>{status.failure_reason || "تعذّر إتمام الدفع."}</FormAlert>}
      <button type="button" disabled={start.isPending} onClick={() => {
        if (client.isMutating({ mutationKey, exact: true })) return
        start.mutate(String(pending ? status.payment_method_id : method.id), { onSuccess: openHostedPayment })
      }}
        className="h-10 rounded-lg bg-brand-burgundy px-5 text-brand-cream disabled:opacity-50">
        {start.isPending ? "جاري فتح جلسة الدفع…" : pending ? "استكمال الدفع الإلكتروني" : "بدء الدفع الإلكتروني"}
      </button>
    </div>
  )
}

function Head({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-2 text-center not-first:sm:border-s not-first:sm:border-(--b-stroke)">
      <dt className="text-sm leading-none font-light text-(--b-text-subtle)">{label}</dt>
      <dd className="text-base leading-tight font-normal">{children}</dd>
    </div>
  )
}

function Products({ order, images }: { order: Order; images: Record<Id, string | undefined> }) {
  return (
    <section className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-[18px]">
      <SectionTitle icon={ShoppingBag} large>
        {L.products(order.items.length)}
      </SectionTitle>
      <ul className="mt-3">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-2.5 border-b border-brand-sand py-3">
            <ProductThumb src={images[item.product_id]} />
            <div className="min-w-0 flex-1">
              <p className="text-base leading-tight font-light">{item.product_name}</p>
              <span className="mt-2 inline-block rounded-[6px] bg-brand-olive/15 px-2 py-1 text-xs leading-none font-light text-brand-olive">
                × {item.quantity}
              </span>
            </div>
            <span className="text-base leading-none font-bold whitespace-nowrap text-brand-burgundy">
              {formatMoney(item.unit_price * item.quantity)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 flex flex-col gap-4 text-sm">
        <Total label={L.subtotal} value={formatMoney(order.subtotal)} />
        <Total label={order.order_type === "shipping" ? L.shippingFee : L.deliveryFee} value={formatMoney(order.fee_amount)} />
        <div className="flex min-h-11 items-center justify-between gap-3 rounded-[10px] bg-brand-olive/18 px-3 text-base font-bold text-brand-burgundy">
          <dt>{L.total}</dt>
          <dd className="whitespace-nowrap">{formatMoney(order.total_amount)}</dd>
        </div>
      </dl>
    </section>
  )
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="font-light text-(--b-text-subtle)">{label}</dt>
      <dd className="font-normal whitespace-nowrap">{value}</dd>
    </div>
  )
}
