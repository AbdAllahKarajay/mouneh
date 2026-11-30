/**
 * @component OrderTypeBadge, ScheduledIndicator, GiftIndicator
 * @feature shared (order display)
 * @purpose Show the three independent order dimensions: type, scheduled, gift.
 * @props orderType / value
 * @rules Scheduled and gift are flags, never order types.
 * @uses Badge, lucide icons
 * @used-by OrdersPage columns, OrderDetailsPage
 */
import { CalendarClockIcon, GiftIcon, PackageIcon, PartyPopperIcon, PlaneIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { orderFlagLabels, orderTypeLabels } from "@/shared/order-display/order-labels"
import type { OrderType } from "@/shared/order-display/order-enums"

const typeIcons = {
  regular: PackageIcon,
  shipping: PlaneIcon,
  event: PartyPopperIcon,
} satisfies Record<OrderType, unknown>

export function OrderTypeBadge({ orderType }: { orderType: OrderType }) {
  const Icon = typeIcons[orderType] ?? PackageIcon
  return (
    <Badge variant="outline" className="gap-1 font-normal">
      <Icon />
      {orderTypeLabels[orderType] ?? orderType}
    </Badge>
  )
}

function FlagIndicator({
  value,
  icon: Icon,
  onLabel,
  offLabel,
}: {
  value: boolean
  icon: typeof GiftIcon
  onLabel: string
  offLabel: string
}) {
  if (!value) {
    return (
      <span className="text-muted-foreground" aria-label={offLabel}>
        —
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-foreground">
      <Icon className="size-4 text-primary" aria-hidden="true" />
      {onLabel}
    </span>
  )
}

export function ScheduledIndicator({ value }: { value: boolean }) {
  return (
    <FlagIndicator
      value={value}
      icon={CalendarClockIcon}
      onLabel={orderFlagLabels.scheduled}
      offLabel={orderFlagLabels.notScheduled}
    />
  )
}

export function GiftIndicator({ value }: { value: boolean }) {
  return (
    <FlagIndicator value={value} icon={GiftIcon} onLabel={orderFlagLabels.gift} offLabel={orderFlagLabels.notGift} />
  )
}
