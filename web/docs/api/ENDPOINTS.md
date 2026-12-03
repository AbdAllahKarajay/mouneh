# ENDPOINTS.md — فهرس swagger.yaml (مولَّد)

> مولَّد من `swagger.yaml` (v3.4.0) عبر `python -I docs/api/gen-endpoints-index.py`. لا تعدّله يدوياً.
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
| GET | `/admin/categories` | products.view \| products.create_edit | List all categories (incl. hidden) | 2112 |
| POST | `/admin/categories` | products.create_edit | Add a category | 2112 |
| PUT | `/admin/categories/{categoryId}` | products.create_edit | Update a category (name, active/hidden) | 2163 |
| GET | `/admin/products` | products.view | List products (any status) | 2282 |
| POST | `/admin/products` | products.create_edit | Create a product or a box | 2282 |
| GET | `/admin/products/{productId}` | products.view | Get a product (admin view) | 2367 |
| PUT | `/admin/products/{productId}` | products.create_edit | Update a product or box | 2367 |
| POST | `/admin/products/{productId}/images` | products.create_edit | Add a product image | 2417 |
| DELETE | `/admin/products/{productId}/images/{imageId}` | products.create_edit | Remove a product image | 2447 |
| GET | `/admin/seasons` | products.view \| products.create_edit | List seasons | 2199 |
| POST | `/admin/seasons` | products.create_edit | Create a season | 2199 |
| PUT | `/admin/seasons/{seasonId}` | products.create_edit | Update a season | 2248 |
| POST | `/admin/uploads/images` | products.create_edit \| subscriptions.manage_plans | Upload a product or subscription plan image | 2026 |

## Admin - Customers

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/customers` | customers.view | List customer accounts | 2867 |
| GET | `/admin/customers/{customerId}` | customers.view | Customer account with active addresses | 2898 |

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
| POST | `/admin/uploads/audio` | grandmas.create_edit | Upload a grandma voice recording | 2070 |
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
| GET | `/admin/reports/grandma-dues` | reports.grandma_dues | Grandma dues report (manual settlement) | 2983 |
| GET | `/admin/reports/sales` | reports.orders_sales | Orders and sales report | 2924 |
| GET | `/admin/reports/subscriptions` | reports.subscriptions | Subscriptions report | 2960 |

## Admin - Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/subscription-cancellation-requests` | subscriptions.view | List cancellation requests | 2700 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/approve` | subscriptions.update_delivery_status | Approve a cancellation request | 2728 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/reject` | subscriptions.update_delivery_status | Reject a cancellation request | 2761 |
| GET | `/admin/subscription-deliveries` | subscriptions.view_deliveries | Subscription deliveries by date ("upcoming deliveries") | 2785 |
| PATCH | `/admin/subscription-deliveries/{deliveryId}` | subscriptions.update_delivery_status | Change a delivery's status | 2830 |
| GET | `/admin/subscription-plans` | subscriptions.view | List plans (any availability) | 2470 |
| POST | `/admin/subscription-plans` | subscriptions.manage_plans | Create a plan | 2470 |
| GET | `/admin/subscription-plans/{planId}` | subscriptions.view | Get a plan | 2534 |
| PUT | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Update a plan | 2534 |
| DELETE | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Delete a plan | 2534 |
| GET | `/admin/subscriptions` | subscriptions.view | List customer subscriptions | 2602 |
| GET | `/admin/subscriptions/{subscriptionId}` | subscriptions.view | Subscription with deliveries, requests, transactions and refunds | 2645 |
| POST | `/admin/subscriptions/{subscriptionId}/refunds` | subscriptions.update_delivery_status | Record a subscription refund | 2667 |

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
| POST | `/orders/{orderId}/reviews` |  | Review selected products in a delivered order | 3264 |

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
| GET | `/super-admin/activity-logs` | role:super_admin | Admin activity log (newest first) | 3217 |
| GET | `/super-admin/admins` | role:super_admin | List admins | 3019 |
| POST | `/super-admin/admins` | role:super_admin | Add an admin | 3019 |
| GET | `/super-admin/admins/{adminId}` | role:super_admin | Get an admin with permissions | 3074 |
| PATCH | `/super-admin/admins/{adminId}` | role:super_admin | Edit or suspend / reactivate an admin | 3074 |
| PUT | `/super-admin/admins/{adminId}/permissions` | role:super_admin | Replace an admin's permissions | 3126 |
| GET | `/super-admin/payment-methods` | role:super_admin | List all payment methods (incl. inactive) | 3196 |
| GET | `/super-admin/permissions` | role:super_admin | Permission catalogue | 3157 |
| GET | `/super-admin/settings/system` | role:super_admin | Get all system settings | 3178 |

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
| Id | 3549 |
| Money | 3553 |
| Timestamp | 3560 |
| TimeOfDay | 3564 |
| PhoneNumber | 3568 |
| ErrorResponse | 3574 |
| ErrorDetail | 3598 |
| PageMeta | 3611 |
| OptionalReasonRequest | 3628 |
| RequiredReasonRequest | 3635 |
| UserRole | 3645 |
| UserStatus | 3651 |
| GrandmaStatus | 3656 |
| CategoryStatus | 3662 |
| SeasonStatus | 3667 |
| ProductStatus | 3674 |
| FulfillmentType | 3680 |
| AvailabilityLabel | 3685 |
| OrderType | 3692 |
| OrderStatus | 3698 |
| PaymentStatus | 3708 |
| PaymentMethodType | 3714 |
| PaymentTransactionStatus | 3719 |
| PlanType | 3725 |
| PlanAvailabilityStatus | 3730 |
| SubscriptionStatus | 3735 |
| SubscriptionDeliveryStatus | 3742 |
| CancellationRequestStatus | 3749 |
| VoiceMessageStatus | 3755 |
| PermissionKey | 3760 |
| NotificationStatus | 3790 |
| NotificationType | 3795 |
| EventType | 3804 |
| RegisterRequest | 3814 |
| LoginRequest | 3850 |
| PhoneRequest | 3862 |
| OtpVerifyRequest | 3870 |
| OtpSentResponse | 3885 |
| ResetTokenResponse | 3895 |
| ResetPasswordRequest | 3902 |
| ChangePasswordRequest | 3920 |
| AuthResponse | 3939 |
| RefreshTokenRequest | 3959 |
| UpdateProfileRequest | 3968 |
| User | 3983 |
| MyProfile | 4012 |
| UserPage | 4030 |
| CustomerDetail | 4042 |
| Permission | 4053 |
| PermissionAssignment | 4091 |
| AdminUser | 4102 |
| AdminUserPage | 4114 |
| AdminCreateInput | 4126 |
| AdminUpdateInput | 4155 |
| ActivityLog | 4177 |
| ActivityLogPage | 4201 |
| Address | 4213 |
| AdminAddress | 4252 |
| AddressInput | 4259 |
| Notification | 4286 |
| NotificationPage | 4313 |
| NotificationStatusUpdate | 4325 |
| Category | 4335 |
| CategoryAdmin | 4353 |
| CategoryInput | 4362 |
| Season | 4378 |
| SeasonAdmin | 4405 |
| SeasonInput | 4411 |
| GrandmaRef | 4429 |
| GrandmaAdminRef | 4439 |
| Grandma | 4445 |
| GrandmaPage | 4471 |
| GrandmaDetail | 4483 |
| GrandmaAdmin | 4500 |
| GrandmaAdminPage | 4526 |
| GrandmaInput | 4538 |
| Recipe | 4564 |
| RecipeAdmin | 4584 |
| RecipeInput | 4590 |
| VoiceMessage | 4602 |
| VoiceMessagePublic | 4638 |
| VoiceMessageInput | 4663 |
| MediaUploadResult | 4679 |
| ProductImage | 4688 |
| ProductImageInput | 4699 |
| ProductChannels | 4708 |
| Product | 4723 |
| AdminProduct | 4806 |
| ProductPage | 4824 |
| AdminProductPage | 4836 |
| ProductInput | 4848 |
| Box | 4908 |
| BoxItem | 4928 |
| BoxItemAdmin | 4949 |
| AdminBox | 4955 |
| BoxInput | 4965 |
| BoxItemInput | 4980 |
| DeliveryZone | 4997 |
| ShippingCountry | 5013 |
| DeliveryPeriod | 5029 |
| DeliveryAvailability | 5045 |
| PaymentMethod | 5081 |
| PublicSettings | 5097 |
| SystemSettings | 5107 |
| PaymentTransaction | 5129 |
| CustomerOrderPaymentTransaction | 5169 |
| CreatePaymentRequest | 5207 |
| PaymentInitiation | 5227 |
| PaymentWebhookEvent | 5241 |
| Refund | 5259 |
| CustomerOrderRefund | 5286 |
| RefundInput | 5313 |
| OrderItemInput | 5330 |
| GiftDetailInput | 5345 |
| ShippingDetailInput | 5378 |
| EventDetailInput | 5412 |
| CheckoutRequest | 5446 |
| CreateOrderRequest | 5489 |
| OrderPreviewItem | 5505 |
| OrderPreview | 5525 |
| PriceChangedErrorResponse | 5570 |
| OrderItem | 5581 |
| OrderShippingDetail | 5614 |
| AdminOrderShippingDetail | 5647 |
| ShipmentInput | 5658 |
| OrderEventDetail | 5672 |
| AdminOrderEventDetail | 5701 |
| OrderGiftDetail | 5708 |
| AdminOrderGiftDetail | 5738 |
| OrderStatusHistory | 5747 |
| OrderStatusUpdateRequest | 5768 |
| AdminOrderUpdate | 5784 |
| OrderSummary | 5799 |
| OrderSummaryPage | 5844 |
| AdminOrderSummary | 5856 |
| AdminOrderSummaryPage | 5865 |
| Order | 5877 |
| AdminOrder | 5985 |
| Review | 6027 |
| OrderReviewsInput | 6058 |
| SubscriptionPlan | 6084 |
| AdminSubscriptionPlan | 6133 |
| SubscriptionPlanPage | 6144 |
| AdminSubscriptionPlanPage | 6156 |
| SubscriptionPlanInput | 6168 |
| CreateSubscriptionRequest | 6209 |
| SubscriptionDelivery | 6229 |
| SubscriptionDeliveryPage | 6248 |
| SubscriptionDeliveryStatusUpdate | 6260 |
| SubscriptionCancellationRequest | 6272 |
| CancellationRequestPage | 6299 |
| Subscription | 6311 |
| AdminSubscription | 6395 |
| SubscriptionPage | 6410 |
| AdminSubscriptionPage | 6422 |
| UpcomingDelivery | 6434 |
| DashboardStats | 6456 |
| Dashboard | 6475 |
| SalesReport | 6511 |
| SubscriptionsReport | 6551 |
| GrandmaDuesReport | 6572 |
| SeasonPage | 6620 |
