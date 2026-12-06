# ENDPOINTS.md — فهرس swagger.yaml (مولَّد)

> مولَّد من `swagger.yaml` (v3.6.0) عبر `python -I docs/api/gen-endpoints-index.py`. لا تعدّله يدوياً.
> `L` = رقم سطر الـ path في swagger.yaml. اقرأ التفاصيل بـ `sed -n 'L,+60p' docs/api/swagger.yaml`.

**113 operations · 92 paths · 22 permission keys**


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
| GET | `/me/notifications` |  | List my in-app notifications (newest first) | 536 |
| PATCH | `/me/notifications/{notificationId}` |  | Mark a notification as read | 561 |
| PUT | `/me/password` |  | Change my password | 409 |
| POST | `/me/phone/change-request` |  | Request a phone change (OTP sent to the new number) | 355 |
| POST | `/me/phone/verify-otp` |  | Confirm the phone change with the OTP | 382 |

## Admin - Catalog

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/categories` | products.view \| products.create_edit | List all categories (incl. hidden) | 2196 |
| POST | `/admin/categories` | products.create_edit | Add a category | 2196 |
| PUT | `/admin/categories/{categoryId}` | products.create_edit | Update a category (name, active/hidden) | 2247 |
| GET | `/admin/products` | products.view | List products (any status) | 2366 |
| POST | `/admin/products` | products.create_edit | Create a product or a box | 2366 |
| GET | `/admin/products/{productId}` | products.view | Get a product (admin view) | 2451 |
| PUT | `/admin/products/{productId}` | products.create_edit | Update a product or box | 2451 |
| POST | `/admin/products/{productId}/images` | products.create_edit | Add a product image | 2501 |
| DELETE | `/admin/products/{productId}/images/{imageId}` | products.create_edit | Remove a product image | 2531 |
| GET | `/admin/seasons` | products.view \| products.create_edit | List seasons | 2283 |
| POST | `/admin/seasons` | products.create_edit | Create a season | 2283 |
| PUT | `/admin/seasons/{seasonId}` | products.create_edit | Update a season | 2332 |
| POST | `/admin/uploads/images` | products.create_edit \| subscriptions.manage_plans | Upload a product or subscription plan image | 2110 |

## Admin - Customers

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/customers` | customers.view | List customer accounts | 2951 |
| GET | `/admin/customers/{customerId}` | customers.view | Customer account with active addresses | 2982 |

## Admin - Dashboard

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/dashboard` | dashboard.view_stats \| dashboard.view_attention_orders \| dashboard.view_upcoming_deliveries | Dashboard home | 1389 |

## Admin - Grandmas

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/grandmas` | grandmas.view | List grandmas | 1751 |
| POST | `/admin/grandmas` | grandmas.create_edit | Add a grandma | 1751 |
| GET | `/admin/grandmas/{grandmaId}` | grandmas.view | Get a grandma (admin view) | 1810 |
| PUT | `/admin/grandmas/{grandmaId}` | grandmas.create_edit | Update a grandma | 1810 |
| PUT | `/admin/grandmas/{grandmaId}/grandma-of-month` | grandmas.set_of_month | Make this grandma the grandma of the month | 1862 |
| GET | `/admin/grandmas/{grandmaId}/recipes` | grandmas.view | List a grandma's recipes | 1887 |
| POST | `/admin/grandmas/{grandmaId}/recipes` | grandmas.create_edit | Add a recipe | 1887 |
| GET | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.view | List a grandma's voice messages (with QR uuid) | 1987 |
| POST | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.create_edit | Add a voice message | 1987 |
| PUT | `/admin/recipes/{recipeId}` | grandmas.create_edit | Update a recipe | 1938 |
| DELETE | `/admin/recipes/{recipeId}` | grandmas.create_edit | Delete a recipe | 1938 |
| POST | `/admin/uploads/audio` | grandmas.create_edit | Upload a grandma voice recording | 2154 |
| PUT | `/admin/voice-messages/{voiceMessageId}` | grandmas.create_edit | Update a voice message (incl. active/inactive) | 2039 |
| GET | `/admin/voice-messages/{voiceMessageId}/qr` | grandmas.view | Download a printable QR image for a voice message | 2074 |

## Admin - Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/orders` | orders.view | All orders (single table, every type) | 1413 |
| GET | `/admin/orders/{orderId}` | orders.view | Order details (admin view) | 1499 |
| PATCH | `/admin/orders/{orderId}` | orders.manage_payment_shipping | Update delivery note or mark a cash order as paid | 1499 |
| POST | `/admin/orders/{orderId}/approve` | orders.accept_reject | Approve a pending order | 1558 |
| POST | `/admin/orders/{orderId}/cancel` | orders.cancel | Cancel an order with a reason | 1682 |
| POST | `/admin/orders/{orderId}/refunds` | orders.manage_payment_shipping | Record a refund (full or partial) | 1715 |
| POST | `/admin/orders/{orderId}/reject` | orders.accept_reject | Reject a pending order with a reason | 1583 |
| PUT | `/admin/orders/{orderId}/shipment` | orders.manage_payment_shipping | Record shipping company and tracking number | 1649 |
| POST | `/admin/orders/{orderId}/status` | orders.update_status | Advance the preparation or delivery status | 1616 |

## Admin - Reports

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/reports/grandma-dues` | reports.grandma_dues | Grandma dues report (manual settlement) | 3067 |
| GET | `/admin/reports/sales` | reports.orders_sales | Orders and sales report | 3008 |
| GET | `/admin/reports/subscriptions` | reports.subscriptions | Subscriptions report | 3044 |

## Admin - Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/subscription-cancellation-requests` | subscriptions.view | List cancellation requests | 2784 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/approve` | subscriptions.update_delivery_status | Approve a cancellation request | 2812 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/reject` | subscriptions.update_delivery_status | Reject a cancellation request | 2845 |
| GET | `/admin/subscription-deliveries` | subscriptions.view_deliveries | Subscription deliveries by date ("upcoming deliveries") | 2869 |
| PATCH | `/admin/subscription-deliveries/{deliveryId}` | subscriptions.update_delivery_status | Change a delivery's status | 2914 |
| GET | `/admin/subscription-plans` | subscriptions.view | List plans (any availability) | 2554 |
| POST | `/admin/subscription-plans` | subscriptions.manage_plans | Create a plan | 2554 |
| GET | `/admin/subscription-plans/{planId}` | subscriptions.view | Get a plan | 2618 |
| PUT | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Update a plan | 2618 |
| DELETE | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Delete a plan | 2618 |
| GET | `/admin/subscriptions` | subscriptions.view | List customer subscriptions | 2686 |
| GET | `/admin/subscriptions/{subscriptionId}` | subscriptions.view | Subscription with deliveries, requests, transactions and refunds | 2729 |
| POST | `/admin/subscriptions/{subscriptionId}/refunds` | subscriptions.update_delivery_status | Record a subscription refund | 2751 |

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
| GET | `/categories` | public | List active categories | 606 |
| GET | `/grandmas` | public | List grandmas | 648 |
| GET | `/grandmas/{grandmaId}` | public | Grandma page | 681 |
| GET | `/products` | public | List active products of a sales channel | 700 |
| GET | `/products/{productId}` | public | Product or box details | 772 |
| GET | `/seasons` | public | List seasons | 622 |
| GET | `/settings/public` | public | Public platform settings (name, language, currency) | 592 |
| GET | `/voice-messages/{voiceMessageUuid}` | public | Public QR voice-message page | 791 |

## Checkout Reference Data

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/cities` | public | List active local-delivery cities | 818 |
| GET | `/delivery-zones` | public | List active service zones with fees | 834 |
| GET | `/delivery/availability` | public | Available local-delivery dates and periods | 923 |
| GET | `/payment-methods` | public | List active payment methods | 906 |
| GET | `/shipping-countries` | public | List supported shipping countries with predefined fees | 860 |
| GET | `/shipping-countries/{id}/cities` | public | List active shipping cities for a shipping country | 876 |

## Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/orders` |  | My orders | 995 |
| POST | `/orders` |  | Create an order (unified checkout) | 995 |
| POST | `/orders/preview` |  | Re-validate the cart and price it (no order is created) | 964 |
| GET | `/orders/{orderId}` |  | My order details and timeline | 1077 |
| POST | `/orders/{orderId}/cancel` |  | Cancel my order | 1100 |

## Payments

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/payments` |  | Start or resume an electronic payment | 1133 |
| POST | `/payments/webhook` | public | Payment gateway callback (server-to-server) | 1207 |
| GET | `/payments/{paymentId}` |  | Get a payment transaction status | 1183 |

## Reviews

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/orders/{orderId}/reviews` |  | Review selected products in a delivered order | 3348 |

## Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/subscription-plans` | public | List available plans | 1228 |
| GET | `/subscription-plans/{planId}` | public | Plan details | 1258 |
| GET | `/subscriptions` |  | My subscriptions (current and past) | 1279 |
| POST | `/subscriptions` |  | Subscribe to a plan | 1279 |
| GET | `/subscriptions/{subscriptionId}` |  | One of my subscriptions with deliveries | 1338 |
| POST | `/subscriptions/{subscriptionId}/cancellation-requests` |  | Request cancellation of my subscription | 1357 |

## Super Admin

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/super-admin/activity-logs` | role:super_admin | Admin activity log (newest first) | 3301 |
| GET | `/super-admin/admins` | role:super_admin | List admins | 3103 |
| POST | `/super-admin/admins` | role:super_admin | Add an admin | 3103 |
| GET | `/super-admin/admins/{adminId}` | role:super_admin | Get an admin with permissions | 3158 |
| PATCH | `/super-admin/admins/{adminId}` | role:super_admin | Edit or suspend / reactivate an admin | 3158 |
| PUT | `/super-admin/admins/{adminId}/permissions` | role:super_admin | Replace an admin's permissions | 3210 |
| GET | `/super-admin/payment-methods` | role:super_admin | List all payment methods (incl. inactive) | 3280 |
| GET | `/super-admin/permissions` | role:super_admin | Permission catalogue | 3241 |
| GET | `/super-admin/settings/system` | role:super_admin | Get all system settings | 3262 |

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
| Id | 3635 |
| Money | 3639 |
| Timestamp | 3646 |
| TimeOfDay | 3650 |
| PhoneNumber | 3654 |
| ErrorResponse | 3660 |
| ErrorDetail | 3684 |
| PageMeta | 3697 |
| OptionalReasonRequest | 3714 |
| RequiredReasonRequest | 3721 |
| UserRole | 3731 |
| UserStatus | 3737 |
| GrandmaStatus | 3742 |
| CategoryStatus | 3748 |
| SeasonStatus | 3753 |
| ProductStatus | 3760 |
| FulfillmentType | 3766 |
| AvailabilityLabel | 3771 |
| OrderType | 3778 |
| OrderStatus | 3784 |
| PaymentStatus | 3794 |
| PaymentMethodType | 3800 |
| PaymentTransactionStatus | 3805 |
| PlanType | 3811 |
| PlanAvailabilityStatus | 3816 |
| SubscriptionStatus | 3821 |
| SubscriptionDeliveryStatus | 3828 |
| CancellationRequestStatus | 3835 |
| VoiceMessageStatus | 3841 |
| PermissionKey | 3846 |
| NotificationStatus | 3874 |
| NotificationType | 3879 |
| EventType | 3888 |
| RegisterRequest | 3898 |
| LoginRequest | 3934 |
| PhoneRequest | 3946 |
| OtpVerifyRequest | 3954 |
| OtpSentResponse | 3969 |
| ResetTokenResponse | 3986 |
| ResetPasswordRequest | 3993 |
| ChangePasswordRequest | 4011 |
| AuthResponse | 4030 |
| RefreshTokenRequest | 4050 |
| UpdateProfileRequest | 4059 |
| User | 4074 |
| MyProfile | 4103 |
| UserPage | 4121 |
| CustomerDetail | 4133 |
| Permission | 4144 |
| PermissionAssignment | 4180 |
| AdminUser | 4191 |
| AdminUserPage | 4203 |
| AdminCreateInput | 4215 |
| AdminUpdateInput | 4244 |
| ActivityLog | 4266 |
| ActivityLogPage | 4290 |
| Address | 4302 |
| AdminAddress | 4345 |
| AddressInput | 4352 |
| Notification | 4378 |
| NotificationPage | 4405 |
| NotificationStatusUpdate | 4417 |
| Category | 4427 |
| CategoryAdmin | 4445 |
| CategoryInput | 4454 |
| Season | 4470 |
| SeasonAdmin | 4497 |
| SeasonInput | 4503 |
| GrandmaRef | 4521 |
| GrandmaAdminRef | 4531 |
| Grandma | 4537 |
| GrandmaPage | 4563 |
| GrandmaDetail | 4575 |
| GrandmaAdmin | 4592 |
| GrandmaAdminPage | 4618 |
| GrandmaInput | 4630 |
| Recipe | 4656 |
| RecipeAdmin | 4676 |
| RecipeInput | 4682 |
| VoiceMessage | 4694 |
| VoiceMessagePublic | 4730 |
| VoiceMessageInput | 4755 |
| MediaUploadResult | 4771 |
| ProductImage | 4780 |
| ProductImageInput | 4791 |
| ProductChannels | 4800 |
| Product | 4815 |
| AdminProduct | 4898 |
| ProductPage | 4916 |
| AdminProductPage | 4928 |
| ProductInput | 4940 |
| Box | 5000 |
| BoxItem | 5020 |
| BoxItemAdmin | 5041 |
| AdminBox | 5047 |
| BoxInput | 5057 |
| BoxItemInput | 5072 |
| City | 5089 |
| DeliveryZone | 5099 |
| ShippingCountry | 5118 |
| ShippingCity | 5134 |
| DeliveryPeriod | 5147 |
| DeliveryAvailability | 5163 |
| PaymentMethod | 5199 |
| PublicSettings | 5215 |
| SystemSettings | 5225 |
| PaymentTransaction | 5247 |
| CustomerOrderPaymentTransaction | 5287 |
| CreatePaymentRequest | 5325 |
| PaymentInitiation | 5345 |
| PaymentWebhookEvent | 5370 |
| Refund | 5388 |
| CustomerOrderRefund | 5415 |
| RefundInput | 5442 |
| OrderItemInput | 5459 |
| GiftDetailInput | 5474 |
| ShippingDetailInput | 5507 |
| EventDetailInput | 5543 |
| CheckoutRequest | 5577 |
| CreateOrderRequest | 5622 |
| OrderPreviewItem | 5638 |
| OrderPreview | 5658 |
| PriceChangedErrorResponse | 5703 |
| OrderItem | 5714 |
| OrderShippingDetail | 5747 |
| AdminOrderShippingDetail | 5788 |
| ShipmentInput | 5799 |
| OrderEventDetail | 5813 |
| AdminOrderEventDetail | 5842 |
| OrderGiftDetail | 5849 |
| AdminOrderGiftDetail | 5879 |
| OrderStatusHistory | 5888 |
| OrderStatusUpdateRequest | 5909 |
| AdminOrderUpdate | 5925 |
| OrderSummary | 5940 |
| OrderSummaryPage | 5985 |
| AdminOrderSummary | 5997 |
| AdminOrderSummaryPage | 6006 |
| Order | 6018 |
| AdminOrder | 6126 |
| Review | 6168 |
| OrderReviewsInput | 6199 |
| SubscriptionPlan | 6225 |
| AdminSubscriptionPlan | 6274 |
| SubscriptionPlanPage | 6285 |
| AdminSubscriptionPlanPage | 6297 |
| SubscriptionPlanInput | 6309 |
| CreateSubscriptionRequest | 6350 |
| SubscriptionDelivery | 6370 |
| SubscriptionDeliveryPage | 6389 |
| SubscriptionDeliveryStatusUpdate | 6401 |
| SubscriptionCancellationRequest | 6413 |
| CancellationRequestPage | 6440 |
| Subscription | 6452 |
| AdminSubscription | 6536 |
| SubscriptionPage | 6551 |
| AdminSubscriptionPage | 6563 |
| UpcomingDelivery | 6575 |
| DashboardStats | 6597 |
| Dashboard | 6616 |
| SalesReport | 6652 |
| SubscriptionsReport | 6692 |
| GrandmaDuesReport | 6713 |
| SeasonPage | 6761 |
