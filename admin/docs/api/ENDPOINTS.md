# ENDPOINTS.md — فهرس swagger.yaml (مولَّد)

> مولَّد من `swagger.yaml` (v3.3.0) عبر `python -I docs/api/gen-endpoints-index.py`. لا تعدّله يدوياً.
> `L` = رقم سطر الـ path في swagger.yaml. اقرأ التفاصيل بـ `sed -n 'L,+60p' docs/api/swagger.yaml`.

**111 operations · 90 paths · 22 permission keys**


## Account

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/me` |  | Get my profile | 312 |
| PATCH | `/me` |  | Update my first and last name | 312 |
| GET | `/me/addresses` |  | List my active addresses | 429 |
| POST | `/me/addresses` |  | Add an address | 429 |
| GET | `/me/addresses/{addressId}` |  | Get one of my addresses | 473 |
| PUT | `/me/addresses/{addressId}` |  | Update one of my addresses | 473 |
| DELETE | `/me/addresses/{addressId}` |  | Delete one of my addresses (soft delete) | 473 |
| GET | `/me/notifications` |  | List my in-app notifications (newest first) | 533 |
| PATCH | `/me/notifications/{notificationId}` |  | Mark a notification as read | 558 |
| PUT | `/me/password` |  | Change my password | 408 |
| POST | `/me/phone/change-request` |  | Request a phone change (OTP sent to the new number) | 354 |
| POST | `/me/phone/verify-otp` |  | Confirm the phone change with the OTP | 381 |

## Admin - Catalog

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/categories` | products.view \| products.create_edit | List all categories (incl. hidden) | 2091 |
| POST | `/admin/categories` | products.create_edit | Add a category | 2091 |
| PUT | `/admin/categories/{categoryId}` | products.create_edit | Update a category (name, active/hidden) | 2142 |
| GET | `/admin/products` | products.view | List products (any status) | 2261 |
| POST | `/admin/products` | products.create_edit | Create a product or a box | 2261 |
| GET | `/admin/products/{productId}` | products.view | Get a product (admin view) | 2346 |
| PUT | `/admin/products/{productId}` | products.create_edit | Update a product or box | 2346 |
| POST | `/admin/products/{productId}/images` | products.create_edit | Add a product image | 2396 |
| DELETE | `/admin/products/{productId}/images/{imageId}` | products.create_edit | Remove a product image | 2426 |
| GET | `/admin/seasons` | products.view \| products.create_edit | List seasons | 2178 |
| POST | `/admin/seasons` | products.create_edit | Create a season | 2178 |
| PUT | `/admin/seasons/{seasonId}` | products.create_edit | Update a season | 2227 |
| POST | `/admin/uploads/images` | products.create_edit | Upload a product image | 2007 |

## Admin - Customers

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/customers` | customers.view | List customer accounts | 2846 |
| GET | `/admin/customers/{customerId}` | customers.view | Customer account with active addresses | 2877 |

## Admin - Dashboard

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/dashboard` | dashboard.view_stats \| dashboard.view_attention_orders \| dashboard.view_upcoming_deliveries | Dashboard home | 1287 |

## Admin - Grandmas

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/grandmas` | grandmas.view | List grandmas | 1648 |
| POST | `/admin/grandmas` | grandmas.create_edit | Add a grandma | 1648 |
| GET | `/admin/grandmas/{grandmaId}` | grandmas.view | Get a grandma (admin view) | 1707 |
| PUT | `/admin/grandmas/{grandmaId}` | grandmas.create_edit | Update a grandma | 1707 |
| PUT | `/admin/grandmas/{grandmaId}/grandma-of-month` | grandmas.set_of_month | Make this grandma the grandma of the month | 1759 |
| GET | `/admin/grandmas/{grandmaId}/recipes` | grandmas.view | List a grandma's recipes | 1784 |
| POST | `/admin/grandmas/{grandmaId}/recipes` | grandmas.create_edit | Add a recipe | 1784 |
| GET | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.view | List a grandma's voice messages (with QR uuid) | 1884 |
| POST | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.create_edit | Add a voice message | 1884 |
| PUT | `/admin/recipes/{recipeId}` | grandmas.create_edit | Update a recipe | 1835 |
| DELETE | `/admin/recipes/{recipeId}` | grandmas.create_edit | Delete a recipe | 1835 |
| POST | `/admin/uploads/audio` | grandmas.create_edit | Upload a grandma voice recording | 2049 |
| PUT | `/admin/voice-messages/{voiceMessageId}` | grandmas.create_edit | Update a voice message (incl. active/inactive) | 1936 |
| GET | `/admin/voice-messages/{voiceMessageId}/qr` | grandmas.view | Download a printable QR image for a voice message | 1971 |

## Admin - Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/orders` | orders.view | All orders (single table, every type) | 1311 |
| GET | `/admin/orders/{orderId}` | orders.view | Order details (admin view) | 1397 |
| PATCH | `/admin/orders/{orderId}` | orders.manage_payment_shipping | Update delivery note or mark a cash order as paid | 1397 |
| POST | `/admin/orders/{orderId}/approve` | orders.accept_reject | Approve a pending order | 1456 |
| POST | `/admin/orders/{orderId}/cancel` | orders.cancel | Cancel an order with a reason | 1580 |
| POST | `/admin/orders/{orderId}/refunds` | orders.manage_payment_shipping | Record a refund (full or partial) | 1613 |
| POST | `/admin/orders/{orderId}/reject` | orders.accept_reject | Reject a pending order with a reason | 1481 |
| PUT | `/admin/orders/{orderId}/shipment` | orders.manage_payment_shipping | Record shipping company and tracking number | 1547 |
| POST | `/admin/orders/{orderId}/status` | orders.update_status | Advance the preparation or delivery status | 1514 |

## Admin - Reports

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/reports/grandma-dues` | reports.grandma_dues | Grandma dues report (manual settlement) | 2962 |
| GET | `/admin/reports/sales` | reports.orders_sales | Orders and sales report | 2903 |
| GET | `/admin/reports/subscriptions` | reports.subscriptions | Subscriptions report | 2939 |

## Admin - Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/subscription-cancellation-requests` | subscriptions.view | List cancellation requests | 2679 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/approve` | subscriptions.update_delivery_status | Approve a cancellation request | 2707 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/reject` | subscriptions.update_delivery_status | Reject a cancellation request | 2740 |
| GET | `/admin/subscription-deliveries` | subscriptions.view_deliveries | Subscription deliveries by date ("upcoming deliveries") | 2764 |
| PATCH | `/admin/subscription-deliveries/{deliveryId}` | subscriptions.update_delivery_status | Change a delivery's status | 2809 |
| GET | `/admin/subscription-plans` | subscriptions.view | List plans (any availability) | 2449 |
| POST | `/admin/subscription-plans` | subscriptions.manage_plans | Create a plan | 2449 |
| GET | `/admin/subscription-plans/{planId}` | subscriptions.view | Get a plan | 2513 |
| PUT | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Update a plan | 2513 |
| DELETE | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Delete a plan | 2513 |
| GET | `/admin/subscriptions` | subscriptions.view | List customer subscriptions | 2581 |
| GET | `/admin/subscriptions/{subscriptionId}` | subscriptions.view | Subscription with deliveries, requests, transactions and refunds | 2624 |
| POST | `/admin/subscriptions/{subscriptionId}/refunds` | subscriptions.update_delivery_status | Record a subscription refund | 2646 |

## Auth

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/auth/login` | public | Log in with phone number and password | 161 |
| POST | `/auth/logout` |  | End the current session | 192 |
| POST | `/auth/password/forgot` | public | Request a password-reset OTP | 241 |
| POST | `/auth/password/reset` | public | Set a new password using the reset token | 292 |
| POST | `/auth/password/verify-otp` | public | Verify the password-reset OTP | 266 |
| POST | `/auth/refresh` | public | Rotate the refresh token and issue a new access token | 212 |
| POST | `/auth/register` | public | Start customer registration (sends OTP) | 106 |
| POST | `/auth/register/verify-otp` | public | Verify the registration OTP and create the account | 135 |

## Catalog

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/categories` | public | List active categories | 603 |
| GET | `/grandmas` | public | List grandmas | 645 |
| GET | `/grandmas/{grandmaId}` | public | Grandma page | 678 |
| GET | `/products` | public | List active products of a sales channel | 697 |
| GET | `/products/{productId}` | public | Product or box details | 769 |
| GET | `/seasons` | public | List seasons | 619 |
| GET | `/settings/public` | public | Public platform settings (name, language, currency) | 589 |
| GET | `/voice-messages/{voiceMessageUuid}` | public | Public QR voice-message page | 788 |

## Checkout Reference Data

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/delivery-zones` | public | List active service zones with fees | 815 |
| GET | `/delivery/availability` | public | Available local-delivery dates and periods | 864 |
| GET | `/payment-methods` | public | List active payment methods | 847 |
| GET | `/shipping-countries` | public | List supported shipping countries with predefined fees | 831 |

## Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/orders` |  | My orders | 932 |
| POST | `/orders` |  | Create an order (unified checkout) | 932 |
| POST | `/orders/preview` |  | Re-validate the cart and price it (no order is created) | 905 |
| GET | `/orders/{orderId}` |  | My order details and timeline | 999 |
| POST | `/orders/{orderId}/cancel` |  | Cancel my order | 1021 |

## Payments

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/payments` |  | Start an electronic payment | 1053 |
| POST | `/payments/webhook` | public | Payment gateway callback (server-to-server) | 1105 |
| GET | `/payments/{paymentId}` |  | Get a payment transaction status | 1081 |

## Reviews

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/orders/{orderId}/reviews` |  | Review selected products in a delivered order | 3243 |

## Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/subscription-plans` | public | List available plans | 1126 |
| GET | `/subscription-plans/{planId}` | public | Plan details | 1156 |
| GET | `/subscriptions` |  | My subscriptions (current and past) | 1177 |
| POST | `/subscriptions` |  | Subscribe to a plan | 1177 |
| GET | `/subscriptions/{subscriptionId}` |  | One of my subscriptions with deliveries | 1236 |
| POST | `/subscriptions/{subscriptionId}/cancellation-requests` |  | Request cancellation of my subscription | 1255 |

## Super Admin

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/super-admin/activity-logs` | role:super_admin | Admin activity log (newest first) | 3196 |
| GET | `/super-admin/admins` | role:super_admin | List admins | 2998 |
| POST | `/super-admin/admins` | role:super_admin | Add an admin | 2998 |
| GET | `/super-admin/admins/{adminId}` | role:super_admin | Get an admin with permissions | 3053 |
| PATCH | `/super-admin/admins/{adminId}` | role:super_admin | Edit or suspend / reactivate an admin | 3053 |
| PUT | `/super-admin/admins/{adminId}/permissions` | role:super_admin | Replace an admin's permissions | 3105 |
| GET | `/super-admin/payment-methods` | role:super_admin | List all payment methods (incl. inactive) | 3175 |
| GET | `/super-admin/permissions` | role:super_admin | Permission catalogue | 3136 |
| GET | `/super-admin/settings/system` | role:super_admin | Get all system settings | 3157 |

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
| Id | 3516 |
| Money | 3520 |
| Timestamp | 3527 |
| TimeOfDay | 3531 |
| PhoneNumber | 3535 |
| ErrorResponse | 3541 |
| ErrorDetail | 3565 |
| PageMeta | 3578 |
| OptionalReasonRequest | 3595 |
| RequiredReasonRequest | 3602 |
| UserRole | 3612 |
| UserStatus | 3618 |
| GrandmaStatus | 3623 |
| CategoryStatus | 3629 |
| SeasonStatus | 3634 |
| ProductStatus | 3641 |
| FulfillmentType | 3647 |
| AvailabilityLabel | 3652 |
| OrderType | 3659 |
| OrderStatus | 3665 |
| PaymentStatus | 3675 |
| PaymentMethodType | 3681 |
| PaymentTransactionStatus | 3686 |
| PlanType | 3692 |
| PlanAvailabilityStatus | 3697 |
| SubscriptionStatus | 3702 |
| SubscriptionDeliveryStatus | 3709 |
| CancellationRequestStatus | 3716 |
| VoiceMessageStatus | 3722 |
| PermissionKey | 3727 |
| NotificationStatus | 3757 |
| NotificationType | 3762 |
| EventType | 3771 |
| RegisterRequest | 3781 |
| LoginRequest | 3817 |
| PhoneRequest | 3829 |
| OtpVerifyRequest | 3837 |
| OtpSentResponse | 3852 |
| ResetTokenResponse | 3862 |
| ResetPasswordRequest | 3869 |
| ChangePasswordRequest | 3887 |
| AuthResponse | 3906 |
| RefreshTokenRequest | 3926 |
| UpdateProfileRequest | 3935 |
| User | 3950 |
| MyProfile | 3979 |
| UserPage | 3997 |
| CustomerDetail | 4009 |
| Permission | 4020 |
| PermissionAssignment | 4058 |
| AdminUser | 4069 |
| AdminUserPage | 4081 |
| AdminCreateInput | 4093 |
| AdminUpdateInput | 4122 |
| ActivityLog | 4144 |
| ActivityLogPage | 4168 |
| Address | 4180 |
| AdminAddress | 4219 |
| AddressInput | 4226 |
| Notification | 4253 |
| NotificationPage | 4280 |
| NotificationStatusUpdate | 4292 |
| Category | 4302 |
| CategoryAdmin | 4320 |
| CategoryInput | 4329 |
| Season | 4345 |
| SeasonAdmin | 4372 |
| SeasonInput | 4378 |
| GrandmaRef | 4396 |
| GrandmaAdminRef | 4406 |
| Grandma | 4412 |
| GrandmaPage | 4438 |
| GrandmaDetail | 4450 |
| GrandmaAdmin | 4467 |
| GrandmaAdminPage | 4493 |
| GrandmaInput | 4505 |
| Recipe | 4531 |
| RecipeAdmin | 4551 |
| RecipeInput | 4557 |
| VoiceMessage | 4569 |
| VoiceMessagePublic | 4605 |
| VoiceMessageInput | 4630 |
| MediaUploadResult | 4646 |
| ProductImage | 4655 |
| ProductImageInput | 4666 |
| ProductChannels | 4675 |
| Product | 4690 |
| AdminProduct | 4773 |
| ProductPage | 4791 |
| AdminProductPage | 4803 |
| ProductInput | 4815 |
| Box | 4875 |
| BoxItem | 4895 |
| BoxItemAdmin | 4916 |
| AdminBox | 4922 |
| BoxInput | 4932 |
| BoxItemInput | 4947 |
| DeliveryZone | 4964 |
| ShippingCountry | 4980 |
| DeliveryPeriod | 4996 |
| DeliveryAvailability | 5012 |
| PaymentMethod | 5048 |
| PublicSettings | 5064 |
| SystemSettings | 5074 |
| PaymentTransaction | 5096 |
| CreatePaymentRequest | 5136 |
| PaymentInitiation | 5156 |
| PaymentWebhookEvent | 5170 |
| Refund | 5188 |
| RefundInput | 5215 |
| OrderItemInput | 5232 |
| GiftDetailInput | 5247 |
| ShippingDetailInput | 5280 |
| EventDetailInput | 5312 |
| CheckoutRequest | 5346 |
| CreateOrderRequest | 5386 |
| OrderPreviewItem | 5401 |
| OrderPreview | 5421 |
| PriceChangedErrorResponse | 5464 |
| OrderItem | 5473 |
| OrderShippingDetail | 5506 |
| AdminOrderShippingDetail | 5539 |
| ShipmentInput | 5550 |
| OrderEventDetail | 5564 |
| AdminOrderEventDetail | 5593 |
| OrderGiftDetail | 5600 |
| AdminOrderGiftDetail | 5630 |
| OrderStatusHistory | 5639 |
| OrderStatusUpdateRequest | 5660 |
| AdminOrderUpdate | 5676 |
| OrderSummary | 5691 |
| OrderSummaryPage | 5734 |
| AdminOrderSummary | 5746 |
| AdminOrderSummaryPage | 5755 |
| Order | 5767 |
| AdminOrder | 5873 |
| Review | 5907 |
| OrderReviewsInput | 5938 |
| SubscriptionPlan | 5964 |
| AdminSubscriptionPlan | 6013 |
| SubscriptionPlanPage | 6024 |
| AdminSubscriptionPlanPage | 6036 |
| SubscriptionPlanInput | 6048 |
| CreateSubscriptionRequest | 6089 |
| SubscriptionDelivery | 6109 |
| SubscriptionDeliveryPage | 6128 |
| SubscriptionDeliveryStatusUpdate | 6140 |
| SubscriptionCancellationRequest | 6152 |
| CancellationRequestPage | 6179 |
| Subscription | 6191 |
| AdminSubscription | 6275 |
| SubscriptionPage | 6290 |
| AdminSubscriptionPage | 6302 |
| UpcomingDelivery | 6314 |
| DashboardStats | 6336 |
| Dashboard | 6355 |
| SalesReport | 6391 |
| SubscriptionsReport | 6431 |
| GrandmaDuesReport | 6452 |
| SeasonPage | 6500 |
