# ENDPOINTS.md — فهرس swagger.yaml (مولَّد)

> مولَّد من `swagger.yaml` (v3.3.4) عبر `python -I docs/api/gen-endpoints-index.py`. لا تعدّله يدوياً.
> `L` = رقم سطر الـ path في swagger.yaml. اقرأ التفاصيل بـ `sed -n 'L,+60p' docs/api/swagger.yaml`.

**111 operations · 90 paths · 22 permission keys**


## Account

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/me` |  | Get my profile | 313 |
| PATCH | `/me` |  | Update my first and last name | 313 |
| GET | `/me/addresses` |  | List my active addresses | 430 |
| POST | `/me/addresses` |  | Add an address | 430 |
| GET | `/me/addresses/{addressId}` |  | Get one of my addresses | 474 |
| PUT | `/me/addresses/{addressId}` |  | Update one of my addresses | 474 |
| DELETE | `/me/addresses/{addressId}` |  | Delete one of my addresses (soft delete) | 474 |
| GET | `/me/notifications` |  | List my in-app notifications (newest first) | 534 |
| PATCH | `/me/notifications/{notificationId}` |  | Mark a notification as read | 559 |
| PUT | `/me/password` |  | Change my password | 409 |
| POST | `/me/phone/change-request` |  | Request a phone change (OTP sent to the new number) | 355 |
| POST | `/me/phone/verify-otp` |  | Confirm the phone change with the OTP | 382 |

## Admin - Catalog

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/categories` | products.view \| products.create_edit | List all categories (incl. hidden) | 2110 |
| POST | `/admin/categories` | products.create_edit | Add a category | 2110 |
| PUT | `/admin/categories/{categoryId}` | products.create_edit | Update a category (name, active/hidden) | 2161 |
| GET | `/admin/products` | products.view | List products (any status) | 2280 |
| POST | `/admin/products` | products.create_edit | Create a product or a box | 2280 |
| GET | `/admin/products/{productId}` | products.view | Get a product (admin view) | 2365 |
| PUT | `/admin/products/{productId}` | products.create_edit | Update a product or box | 2365 |
| POST | `/admin/products/{productId}/images` | products.create_edit | Add a product image | 2415 |
| DELETE | `/admin/products/{productId}/images/{imageId}` | products.create_edit | Remove a product image | 2445 |
| GET | `/admin/seasons` | products.view \| products.create_edit | List seasons | 2197 |
| POST | `/admin/seasons` | products.create_edit | Create a season | 2197 |
| PUT | `/admin/seasons/{seasonId}` | products.create_edit | Update a season | 2246 |
| POST | `/admin/uploads/images` | products.create_edit | Upload a product image | 2026 |

## Admin - Customers

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/customers` | customers.view | List customer accounts | 2865 |
| GET | `/admin/customers/{customerId}` | customers.view | Customer account with active addresses | 2896 |

## Admin - Dashboard

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/dashboard` | dashboard.view_stats \| dashboard.view_attention_orders \| dashboard.view_upcoming_deliveries | Dashboard home | 1305 |

## Admin - Grandmas

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/grandmas` | grandmas.view | List grandmas | 1667 |
| POST | `/admin/grandmas` | grandmas.create_edit | Add a grandma | 1667 |
| GET | `/admin/grandmas/{grandmaId}` | grandmas.view | Get a grandma (admin view) | 1726 |
| PUT | `/admin/grandmas/{grandmaId}` | grandmas.create_edit | Update a grandma | 1726 |
| PUT | `/admin/grandmas/{grandmaId}/grandma-of-month` | grandmas.set_of_month | Make this grandma the grandma of the month | 1778 |
| GET | `/admin/grandmas/{grandmaId}/recipes` | grandmas.view | List a grandma's recipes | 1803 |
| POST | `/admin/grandmas/{grandmaId}/recipes` | grandmas.create_edit | Add a recipe | 1803 |
| GET | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.view | List a grandma's voice messages (with QR uuid) | 1903 |
| POST | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.create_edit | Add a voice message | 1903 |
| PUT | `/admin/recipes/{recipeId}` | grandmas.create_edit | Update a recipe | 1854 |
| DELETE | `/admin/recipes/{recipeId}` | grandmas.create_edit | Delete a recipe | 1854 |
| POST | `/admin/uploads/audio` | grandmas.create_edit | Upload a grandma voice recording | 2068 |
| PUT | `/admin/voice-messages/{voiceMessageId}` | grandmas.create_edit | Update a voice message (incl. active/inactive) | 1955 |
| GET | `/admin/voice-messages/{voiceMessageId}/qr` | grandmas.view | Download a printable QR image for a voice message | 1990 |

## Admin - Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/orders` | orders.view | All orders (single table, every type) | 1329 |
| GET | `/admin/orders/{orderId}` | orders.view | Order details (admin view) | 1415 |
| PATCH | `/admin/orders/{orderId}` | orders.manage_payment_shipping | Update delivery note or mark a cash order as paid | 1415 |
| POST | `/admin/orders/{orderId}/approve` | orders.accept_reject | Approve a pending order | 1474 |
| POST | `/admin/orders/{orderId}/cancel` | orders.cancel | Cancel an order with a reason | 1598 |
| POST | `/admin/orders/{orderId}/refunds` | orders.manage_payment_shipping | Record a refund (full or partial) | 1631 |
| POST | `/admin/orders/{orderId}/reject` | orders.accept_reject | Reject a pending order with a reason | 1499 |
| PUT | `/admin/orders/{orderId}/shipment` | orders.manage_payment_shipping | Record shipping company and tracking number | 1565 |
| POST | `/admin/orders/{orderId}/status` | orders.update_status | Advance the preparation or delivery status | 1532 |

## Admin - Reports

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/reports/grandma-dues` | reports.grandma_dues | Grandma dues report (manual settlement) | 2981 |
| GET | `/admin/reports/sales` | reports.orders_sales | Orders and sales report | 2922 |
| GET | `/admin/reports/subscriptions` | reports.subscriptions | Subscriptions report | 2958 |

## Admin - Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/subscription-cancellation-requests` | subscriptions.view | List cancellation requests | 2698 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/approve` | subscriptions.update_delivery_status | Approve a cancellation request | 2726 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/reject` | subscriptions.update_delivery_status | Reject a cancellation request | 2759 |
| GET | `/admin/subscription-deliveries` | subscriptions.view_deliveries | Subscription deliveries by date ("upcoming deliveries") | 2783 |
| PATCH | `/admin/subscription-deliveries/{deliveryId}` | subscriptions.update_delivery_status | Change a delivery's status | 2828 |
| GET | `/admin/subscription-plans` | subscriptions.view | List plans (any availability) | 2468 |
| POST | `/admin/subscription-plans` | subscriptions.manage_plans | Create a plan | 2468 |
| GET | `/admin/subscription-plans/{planId}` | subscriptions.view | Get a plan | 2532 |
| PUT | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Update a plan | 2532 |
| DELETE | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Delete a plan | 2532 |
| GET | `/admin/subscriptions` | subscriptions.view | List customer subscriptions | 2600 |
| GET | `/admin/subscriptions/{subscriptionId}` | subscriptions.view | Subscription with deliveries, requests, transactions and refunds | 2643 |
| POST | `/admin/subscriptions/{subscriptionId}/refunds` | subscriptions.update_delivery_status | Record a subscription refund | 2665 |

## Auth

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/auth/login` | public | Log in with phone number and password | 162 |
| POST | `/auth/logout` |  | End the current session | 193 |
| POST | `/auth/password/forgot` | public | Request a password-reset OTP | 242 |
| POST | `/auth/password/reset` | public | Set a new password using the reset token | 293 |
| POST | `/auth/password/verify-otp` | public | Verify the password-reset OTP | 267 |
| POST | `/auth/refresh` | public | Rotate the refresh token and issue a new access token | 213 |
| POST | `/auth/register` | public | Start customer registration (sends OTP) | 107 |
| POST | `/auth/register/verify-otp` | public | Verify the registration OTP and create the account | 136 |

## Catalog

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/categories` | public | List active categories | 604 |
| GET | `/grandmas` | public | List grandmas | 646 |
| GET | `/grandmas/{grandmaId}` | public | Grandma page | 679 |
| GET | `/products` | public | List active products of a sales channel | 698 |
| GET | `/products/{productId}` | public | Product or box details | 770 |
| GET | `/seasons` | public | List seasons | 620 |
| GET | `/settings/public` | public | Public platform settings (name, language, currency) | 590 |
| GET | `/voice-messages/{voiceMessageUuid}` | public | Public QR voice-message page | 789 |

## Checkout Reference Data

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/delivery-zones` | public | List active service zones with fees | 816 |
| GET | `/delivery/availability` | public | Available local-delivery dates and periods | 865 |
| GET | `/payment-methods` | public | List active payment methods | 848 |
| GET | `/shipping-countries` | public | List supported shipping countries with predefined fees | 832 |

## Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/orders` |  | My orders | 934 |
| POST | `/orders` |  | Create an order (unified checkout) | 934 |
| POST | `/orders/preview` |  | Re-validate the cart and price it (no order is created) | 906 |
| GET | `/orders/{orderId}` |  | My order details and timeline | 1015 |
| POST | `/orders/{orderId}/cancel` |  | Cancel my order | 1038 |

## Payments

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/payments` |  | Start an electronic payment | 1071 |
| POST | `/payments/webhook` | public | Payment gateway callback (server-to-server) | 1123 |
| GET | `/payments/{paymentId}` |  | Get a payment transaction status | 1099 |

## Reviews

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/orders/{orderId}/reviews` |  | Review selected products in a delivered order | 3262 |

## Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/subscription-plans` | public | List available plans | 1144 |
| GET | `/subscription-plans/{planId}` | public | Plan details | 1174 |
| GET | `/subscriptions` |  | My subscriptions (current and past) | 1195 |
| POST | `/subscriptions` |  | Subscribe to a plan | 1195 |
| GET | `/subscriptions/{subscriptionId}` |  | One of my subscriptions with deliveries | 1254 |
| POST | `/subscriptions/{subscriptionId}/cancellation-requests` |  | Request cancellation of my subscription | 1273 |

## Super Admin

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/super-admin/activity-logs` | role:super_admin | Admin activity log (newest first) | 3215 |
| GET | `/super-admin/admins` | role:super_admin | List admins | 3017 |
| POST | `/super-admin/admins` | role:super_admin | Add an admin | 3017 |
| GET | `/super-admin/admins/{adminId}` | role:super_admin | Get an admin with permissions | 3072 |
| PATCH | `/super-admin/admins/{adminId}` | role:super_admin | Edit or suspend / reactivate an admin | 3072 |
| PUT | `/super-admin/admins/{adminId}/permissions` | role:super_admin | Replace an admin's permissions | 3124 |
| GET | `/super-admin/payment-methods` | role:super_admin | List all payment methods (incl. inactive) | 3194 |
| GET | `/super-admin/permissions` | role:super_admin | Permission catalogue | 3155 |
| GET | `/super-admin/settings/system` | role:super_admin | Get all system settings | 3176 |

## Permission keys (x-required-permission)

- `customers.view`
- `dashboard.view_attention_orders`
- `dashboard.view_stats`
- `dashboard.view_upcoming_deliveries`
- `grandmas.create_edit`
- `grandmas.set_of_month`
- `grandmas.view`
- `orders.accept_reject`
- `orders.cancel`
- `orders.manage_payment_shipping`
- `orders.update_status`
- `orders.view`
- `products.create_edit`
- `products.view`
- `reports.grandma_dues`
- `reports.orders_sales`
- `reports.subscriptions`
- `role:super_admin`
- `subscriptions.manage_plans`
- `subscriptions.update_delivery_status`
- `subscriptions.view`
- `subscriptions.view_deliveries`

## Schemas (components.schemas)

| Schema | L |
|---|---|
| Id | 3547 |
| Money | 3551 |
| Timestamp | 3558 |
| TimeOfDay | 3562 |
| PhoneNumber | 3566 |
| ErrorResponse | 3572 |
| ErrorDetail | 3596 |
| PageMeta | 3609 |
| OptionalReasonRequest | 3626 |
| RequiredReasonRequest | 3633 |
| UserRole | 3643 |
| UserStatus | 3649 |
| GrandmaStatus | 3654 |
| CategoryStatus | 3660 |
| SeasonStatus | 3665 |
| ProductStatus | 3672 |
| FulfillmentType | 3678 |
| AvailabilityLabel | 3683 |
| OrderType | 3690 |
| OrderStatus | 3696 |
| PaymentStatus | 3706 |
| PaymentMethodType | 3712 |
| PaymentTransactionStatus | 3717 |
| PlanType | 3723 |
| PlanAvailabilityStatus | 3728 |
| SubscriptionStatus | 3733 |
| SubscriptionDeliveryStatus | 3740 |
| CancellationRequestStatus | 3747 |
| VoiceMessageStatus | 3753 |
| PermissionKey | 3758 |
| NotificationStatus | 3788 |
| NotificationType | 3793 |
| EventType | 3802 |
| RegisterRequest | 3812 |
| LoginRequest | 3848 |
| PhoneRequest | 3860 |
| OtpVerifyRequest | 3868 |
| OtpSentResponse | 3883 |
| ResetTokenResponse | 3893 |
| ResetPasswordRequest | 3900 |
| ChangePasswordRequest | 3918 |
| AuthResponse | 3937 |
| RefreshTokenRequest | 3957 |
| UpdateProfileRequest | 3966 |
| User | 3981 |
| MyProfile | 4010 |
| UserPage | 4028 |
| CustomerDetail | 4040 |
| Permission | 4051 |
| PermissionAssignment | 4089 |
| AdminUser | 4100 |
| AdminUserPage | 4112 |
| AdminCreateInput | 4124 |
| AdminUpdateInput | 4153 |
| ActivityLog | 4175 |
| ActivityLogPage | 4199 |
| Address | 4211 |
| AdminAddress | 4250 |
| AddressInput | 4257 |
| Notification | 4284 |
| NotificationPage | 4311 |
| NotificationStatusUpdate | 4323 |
| Category | 4333 |
| CategoryAdmin | 4351 |
| CategoryInput | 4360 |
| Season | 4376 |
| SeasonAdmin | 4403 |
| SeasonInput | 4409 |
| GrandmaRef | 4427 |
| GrandmaAdminRef | 4437 |
| Grandma | 4443 |
| GrandmaPage | 4469 |
| GrandmaDetail | 4481 |
| GrandmaAdmin | 4498 |
| GrandmaAdminPage | 4524 |
| GrandmaInput | 4536 |
| Recipe | 4562 |
| RecipeAdmin | 4582 |
| RecipeInput | 4588 |
| VoiceMessage | 4600 |
| VoiceMessagePublic | 4636 |
| VoiceMessageInput | 4661 |
| MediaUploadResult | 4677 |
| ProductImage | 4686 |
| ProductImageInput | 4697 |
| ProductChannels | 4706 |
| Product | 4721 |
| AdminProduct | 4804 |
| ProductPage | 4822 |
| AdminProductPage | 4834 |
| ProductInput | 4846 |
| Box | 4906 |
| BoxItem | 4926 |
| BoxItemAdmin | 4947 |
| AdminBox | 4953 |
| BoxInput | 4963 |
| BoxItemInput | 4978 |
| DeliveryZone | 4995 |
| ShippingCountry | 5011 |
| DeliveryPeriod | 5027 |
| DeliveryAvailability | 5043 |
| PaymentMethod | 5079 |
| PublicSettings | 5095 |
| SystemSettings | 5105 |
| PaymentTransaction | 5127 |
| CustomerOrderPaymentTransaction | 5167 |
| CreatePaymentRequest | 5205 |
| PaymentInitiation | 5225 |
| PaymentWebhookEvent | 5239 |
| Refund | 5257 |
| CustomerOrderRefund | 5284 |
| RefundInput | 5311 |
| OrderItemInput | 5328 |
| GiftDetailInput | 5343 |
| ShippingDetailInput | 5376 |
| EventDetailInput | 5410 |
| CheckoutRequest | 5444 |
| CreateOrderRequest | 5487 |
| OrderPreviewItem | 5503 |
| OrderPreview | 5523 |
| PriceChangedErrorResponse | 5568 |
| OrderItem | 5579 |
| OrderShippingDetail | 5612 |
| AdminOrderShippingDetail | 5645 |
| ShipmentInput | 5656 |
| OrderEventDetail | 5670 |
| AdminOrderEventDetail | 5699 |
| OrderGiftDetail | 5706 |
| AdminOrderGiftDetail | 5736 |
| OrderStatusHistory | 5745 |
| OrderStatusUpdateRequest | 5766 |
| AdminOrderUpdate | 5782 |
| OrderSummary | 5797 |
| OrderSummaryPage | 5842 |
| AdminOrderSummary | 5854 |
| AdminOrderSummaryPage | 5863 |
| Order | 5875 |
| AdminOrder | 5983 |
| Review | 6025 |
| OrderReviewsInput | 6056 |
| SubscriptionPlan | 6082 |
| AdminSubscriptionPlan | 6131 |
| SubscriptionPlanPage | 6142 |
| AdminSubscriptionPlanPage | 6154 |
| SubscriptionPlanInput | 6166 |
| CreateSubscriptionRequest | 6207 |
| SubscriptionDelivery | 6227 |
| SubscriptionDeliveryPage | 6246 |
| SubscriptionDeliveryStatusUpdate | 6258 |
| SubscriptionCancellationRequest | 6270 |
| CancellationRequestPage | 6297 |
| Subscription | 6309 |
| AdminSubscription | 6393 |
| SubscriptionPage | 6408 |
| AdminSubscriptionPage | 6420 |
| UpcomingDelivery | 6432 |
| DashboardStats | 6454 |
| Dashboard | 6473 |
| SalesReport | 6509 |
| SubscriptionsReport | 6549 |
| GrandmaDuesReport | 6570 |
| SeasonPage | 6618 |
