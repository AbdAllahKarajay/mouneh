/**
 * @component AccountStatusBadge, SubscriptionStatusBadge
 * @feature customers
 * @purpose Map a customer account status (active / disabled) and a subscription status to the
 *          shared StatusBadge.
 * @props status
 * @rules Display only.
 * @uses StatusBadge, customers labels
 * @used-by customers-columns, CustomerProfilePage, CustomerSubscriptionsSection
 */
import { accountStatusLabels, subscriptionStatusLabels } from "@/features/customers/labels"
import type { AccountStatus, SubscriptionStatus } from "@/features/customers/types/customer.types"
import { StatusBadge, type StatusTone } from "@/shared/components/status-badge/StatusBadge"

const accountTones: Record<AccountStatus, StatusTone> = { active: "success", disabled: "neutral" }

const subscriptionTones: Record<SubscriptionStatus, StatusTone> = {
  pending_payment: "warning",
  active: "success",
  completed: "info",
  cancelled: "danger",
}

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return <StatusBadge label={accountStatusLabels[status] ?? status} tone={accountTones[status] ?? "neutral"} />
}

export function SubscriptionStatusBadge({ status }: { status: SubscriptionStatus }) {
  return <StatusBadge label={subscriptionStatusLabels[status] ?? status} tone={subscriptionTones[status] ?? "neutral"} />
}
