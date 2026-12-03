import type { ApiQuery, ApiSchema } from "@/shared/types/api"
import type { PaginationParams } from "@/shared/types/pagination"

export type Plan = ApiSchema<"AdminSubscriptionPlan">
export type PlanInput = ApiSchema<"SubscriptionPlanInput">
export type PlanType = ApiSchema<"PlanType">
export type PlanStatus = ApiSchema<"PlanAvailabilityStatus">
export type Subscription = ApiSchema<"AdminSubscription">
export type SubscriptionStatus = ApiSchema<"SubscriptionStatus">
export type Delivery = ApiSchema<"SubscriptionDelivery">
export type DeliveryStatus = ApiSchema<"SubscriptionDeliveryStatus">
export type DeliveryUpdate = ApiSchema<"SubscriptionDeliveryStatusUpdate">
export type Cancellation = ApiSchema<"SubscriptionCancellationRequest">
export type CancellationStatus = ApiSchema<"CancellationRequestStatus">
export type RefundInput = ApiSchema<"RefundInput">
export type PaymentStatus = ApiSchema<"PaymentTransactionStatus">
export type CustomerOption = Pick<ApiSchema<"User">, "id" | "first_name" | "last_name" | "phone">
export type LookupOption = { id: string; name: string }

type Filters<T extends "adminListPlans" | "adminListSubscriptions" | "adminListSubscriptionDeliveries" | "adminListCancellationRequests"> =
  Omit<NonNullable<ApiQuery<T>>, keyof PaginationParams>

export type PlanFilters = Filters<"adminListPlans">
export type SubscriptionFilters = Filters<"adminListSubscriptions">
export type DeliveryFilters = Filters<"adminListSubscriptionDeliveries">
export type CancellationFilters = Filters<"adminListCancellationRequests">
