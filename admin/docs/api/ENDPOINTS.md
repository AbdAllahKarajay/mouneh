# ENDPOINTS.md — فهرس swagger.yaml (مولَّد)

> مولَّد من `swagger.yaml` (v3.0.0) عبر `python -I docs/api/gen-endpoints-index.py`. لا تعدّله يدوياً.
> `L` = رقم سطر الـ path في swagger.yaml. اقرأ التفاصيل بـ `sed -n 'L,+60p' docs/api/swagger.yaml`.

**108 operations · 87 paths · 22 permission keys**


## Account

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/me` |  | Get my profile | 311 |
| PATCH | `/me` |  | Update my first and last name | 311 |
| GET | `/me/addresses` |  | List my active addresses | 424 |
| POST | `/me/addresses` |  | Add an address | 424 |
| GET | `/me/addresses/{addressId}` |  | Get one of my addresses | 468 |
| PUT | `/me/addresses/{addressId}` |  | Update one of my addresses | 468 |
| DELETE | `/me/addresses/{addressId}` |  | Delete one of my addresses (soft delete) | 468 |
| GET | `/me/notifications` |  | List my in-app notifications (newest first) | 528 |
| PATCH | `/me/notifications/{notificationId}` |  | Mark a notification as read | 553 |
| PUT | `/me/password` |  | Change my password | 403 |
| POST | `/me/phone/change-request` |  | Request a phone change (OTP sent to the new number) | 349 |
| POST | `/me/phone/verify-otp` |  | Confirm the phone change with the OTP | 376 |

## Admin - Catalog

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/categories` | products.view \| products.create_edit | List all categories (incl. hidden) | 1966 |
| POST | `/admin/categories` | products.create_edit | Add a category | 1966 |
| PUT | `/admin/categories/{categoryId}` | products.create_edit | Update a category (name, active/hidden) | 2017 |
| GET | `/admin/products` | products.view | List products (any status) | 2136 |
| POST | `/admin/products` | products.create_edit | Create a product or a box | 2136 |
| GET | `/admin/products/{productId}` | products.view | Get a product (admin view) | 2221 |
| PUT | `/admin/products/{productId}` | products.create_edit | Update a product or box | 2221 |
| POST | `/admin/products/{productId}/images` | products.create_edit | Add a product image | 2271 |
| DELETE | `/admin/products/{productId}/images/{imageId}` | products.create_edit | Remove a product image | 2301 |
| GET | `/admin/seasons` | products.view \| products.create_edit | List seasons | 2053 |
| POST | `/admin/seasons` | products.create_edit | Create a season | 2053 |
| PUT | `/admin/seasons/{seasonId}` | products.create_edit | Update a season | 2102 |

## Admin - Customers

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/customers` | customers.view | List customer accounts | 2721 |
| GET | `/admin/customers/{customerId}` | customers.view | Customer account with active addresses | 2752 |

## Admin - Dashboard

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/dashboard` | dashboard.view_stats \| dashboard.view_attention_orders \| dashboard.view_upcoming_deliveries | Dashboard home | 1282 |

## Admin - Grandmas

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/grandmas` | grandmas.view | List grandmas | 1643 |
| POST | `/admin/grandmas` | grandmas.create_edit | Add a grandma | 1643 |
| GET | `/admin/grandmas/{grandmaId}` | grandmas.view | Get a grandma (admin view) | 1702 |
| PUT | `/admin/grandmas/{grandmaId}` | grandmas.create_edit | Update a grandma | 1702 |
| PUT | `/admin/grandmas/{grandmaId}/grandma-of-month` | grandmas.set_of_month | Make this grandma the grandma of the month | 1754 |
| GET | `/admin/grandmas/{grandmaId}/recipes` | grandmas.view | List a grandma's recipes | 1779 |
| POST | `/admin/grandmas/{grandmaId}/recipes` | grandmas.create_edit | Add a recipe | 1779 |
| GET | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.view | List a grandma's voice messages (with QR uuid) | 1879 |
| POST | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.create_edit | Add a voice message | 1879 |
| PUT | `/admin/recipes/{recipeId}` | grandmas.create_edit | Update a recipe | 1830 |
| DELETE | `/admin/recipes/{recipeId}` | grandmas.create_edit | Delete a recipe | 1830 |
| PUT | `/admin/voice-messages/{voiceMessageId}` | grandmas.create_edit | Update a voice message (incl. active/inactive) | 1931 |

## Admin - Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/orders` | orders.view | All orders (single table, every type) | 1306 |
| GET | `/admin/orders/{orderId}` | orders.view | Order details (admin view) | 1392 |
| PATCH | `/admin/orders/{orderId}` | orders.manage_payment_shipping | Update delivery note or mark a cash order as paid | 1392 |
| POST | `/admin/orders/{orderId}/approve` | orders.accept_reject | Approve a pending order | 1451 |
| POST | `/admin/orders/{orderId}/cancel` | orders.cancel | Cancel an order with a reason | 1575 |
| POST | `/admin/orders/{orderId}/refunds` | orders.manage_payment_shipping | Record a refund (full or partial) | 1608 |
| POST | `/admin/orders/{orderId}/reject` | orders.accept_reject | Reject a pending order with a reason | 1476 |
| PUT | `/admin/orders/{orderId}/shipment` | orders.manage_payment_shipping | Record shipping company and tracking number | 1542 |
| POST | `/admin/orders/{orderId}/status` | orders.update_status | Advance the preparation or delivery status | 1509 |

## Admin - Reports

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/reports/grandma-dues` | reports.grandma_dues | Grandma dues report (manual settlement) | 2837 |
| GET | `/admin/reports/sales` | reports.orders_sales | Orders and sales report | 2778 |
| GET | `/admin/reports/subscriptions` | reports.subscriptions | Subscriptions report | 2814 |

## Admin - Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/subscription-cancellation-requests` | subscriptions.view | List cancellation requests | 2554 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/approve` | subscriptions.update_delivery_status | Approve a cancellation request | 2582 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/reject` | subscriptions.update_delivery_status | Reject a cancellation request | 2615 |
| GET | `/admin/subscription-deliveries` | subscriptions.view_deliveries | Subscription deliveries by date ("upcoming deliveries") | 2639 |
| PATCH | `/admin/subscription-deliveries/{deliveryId}` | subscriptions.update_delivery_status | Change a delivery's status | 2684 |
| GET | `/admin/subscription-plans` | subscriptions.view | List plans (any availability) | 2324 |
| POST | `/admin/subscription-plans` | subscriptions.manage_plans | Create a plan | 2324 |
| GET | `/admin/subscription-plans/{planId}` | subscriptions.view | Get a plan | 2388 |
| PUT | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Update a plan | 2388 |
| DELETE | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Delete a plan | 2388 |
| GET | `/admin/subscriptions` | subscriptions.view | List customer subscriptions | 2456 |
| GET | `/admin/subscriptions/{subscriptionId}` | subscriptions.view | Subscription with deliveries, requests, transactions and refunds | 2499 |
| POST | `/admin/subscriptions/{subscriptionId}/refunds` | subscriptions.update_delivery_status | Record a subscription refund | 2521 |

## Auth

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/auth/login` | public | Log in with phone number and password | 160 |
| POST | `/auth/logout` |  | End the current session | 191 |
| POST | `/auth/password/forgot` | public | Request a password-reset OTP | 240 |
| POST | `/auth/password/reset` | public | Set a new password using the reset token | 291 |
| POST | `/auth/password/verify-otp` | public | Verify the password-reset OTP | 265 |
| POST | `/auth/refresh` | public | Rotate the refresh token and issue a new access token | 211 |
| POST | `/auth/register` | public | Start customer registration (sends OTP) | 105 |
| POST | `/auth/register/verify-otp` | public | Verify the registration OTP and create the account | 134 |

## Catalog

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/categories` | public | List active categories | 598 |
| GET | `/grandmas` | public | List grandmas | 640 |
| GET | `/grandmas/{grandmaId}` | public | Grandma page | 673 |
| GET | `/products` | public | List active products of a sales channel | 692 |
| GET | `/products/{productId}` | public | Product or box details | 764 |
| GET | `/seasons` | public | List seasons | 614 |
| GET | `/settings/public` | public | Public platform settings (name, language, currency) | 584 |
| GET | `/voice-messages/{voiceMessageUuid}` | public | Public QR voice-message page | 783 |

## Checkout Reference Data

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/delivery-zones` | public | List active service zones with fees | 810 |
| GET | `/delivery/availability` | public | Available local-delivery dates and periods | 859 |
| GET | `/payment-methods` | public | List active payment methods | 842 |
| GET | `/shipping-countries` | public | List supported shipping countries with predefined fees | 826 |

## Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/orders` |  | My orders | 927 |
| POST | `/orders` |  | Create an order (unified checkout) | 927 |
| POST | `/orders/preview` |  | Re-validate the cart and price it (no order is created) | 900 |
| GET | `/orders/{orderId}` |  | My order details and timeline | 994 |
| POST | `/orders/{orderId}/cancel` |  | Cancel my order | 1016 |

## Payments

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/payments` |  | Start an electronic payment | 1048 |
| POST | `/payments/webhook` | public | Payment gateway callback (server-to-server) | 1100 |
| GET | `/payments/{paymentId}` |  | Get a payment transaction status | 1076 |

## Reviews

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/orders/{orderId}/review` |  | Review a delivered order | 3118 |

## Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/subscription-plans` | public | List available plans | 1121 |
| GET | `/subscription-plans/{planId}` | public | Plan details | 1151 |
| GET | `/subscriptions` |  | My subscriptions (current and past) | 1172 |
| POST | `/subscriptions` |  | Subscribe to a plan | 1172 |
| GET | `/subscriptions/{subscriptionId}` |  | One of my subscriptions with deliveries | 1231 |
| POST | `/subscriptions/{subscriptionId}/cancellation-requests` |  | Request cancellation of my subscription | 1250 |

## Super Admin

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/super-admin/activity-logs` | role:super_admin | Admin activity log (newest first) | 3071 |
| GET | `/super-admin/admins` | role:super_admin | List admins | 2873 |
| POST | `/super-admin/admins` | role:super_admin | Add an admin | 2873 |
| GET | `/super-admin/admins/{adminId}` | role:super_admin | Get an admin with permissions | 2928 |
| PATCH | `/super-admin/admins/{adminId}` | role:super_admin | Edit or suspend / reactivate an admin | 2928 |
| PUT | `/super-admin/admins/{adminId}/permissions` | role:super_admin | Replace an admin's permissions | 2980 |
| GET | `/super-admin/payment-methods` | role:super_admin | List all payment methods (incl. inactive) | 3050 |
| GET | `/super-admin/permissions` | role:super_admin | Permission catalogue | 3011 |
| GET | `/super-admin/settings/system` | role:super_admin | Get all system settings | 3032 |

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
| Id | 3369 |
| Money | 3373 |
| Timestamp | 3380 |
| TimeOfDay | 3384 |
| PhoneNumber | 3388 |
| ErrorResponse | 3394 |
| ErrorDetail | 3418 |
| PageMeta | 3431 |
| OptionalReasonRequest | 3448 |
| RequiredReasonRequest | 3455 |
| UserRole | 3465 |
| UserStatus | 3471 |
| GrandmaStatus | 3476 |
| CategoryStatus | 3482 |
| SeasonStatus | 3487 |
| ProductStatus | 3494 |
| FulfillmentType | 3500 |
| AvailabilityLabel | 3505 |
| OrderType | 3512 |
| OrderStatus | 3518 |
| PaymentStatus | 3528 |
| PaymentMethodType | 3534 |
| PaymentTransactionStatus | 3539 |
| PlanType | 3545 |
| PlanAvailabilityStatus | 3550 |
| SubscriptionStatus | 3555 |
| SubscriptionDeliveryStatus | 3562 |
| CancellationRequestStatus | 3569 |
| VoiceMessageStatus | 3575 |
| NotificationStatus | 3580 |
| NotificationType | 3585 |
| EventType | 3594 |
| RegisterRequest | 3604 |
| LoginRequest | 3640 |
| PhoneRequest | 3652 |
| OtpVerifyRequest | 3660 |
| OtpSentResponse | 3675 |
| ResetTokenResponse | 3685 |
| ResetPasswordRequest | 3692 |
| ChangePasswordRequest | 3710 |
| AuthResponse | 3729 |
| RefreshTokenRequest | 3749 |
| UpdateProfileRequest | 3758 |
| User | 3773 |
| UserPage | 3802 |
| CustomerDetail | 3814 |
| Permission | 3825 |
| PermissionAssignment | 3863 |
| AdminUser | 3874 |
| AdminUserPage | 3886 |
| AdminCreateInput | 3898 |
| AdminUpdateInput | 3927 |
| ActivityLog | 3949 |
| ActivityLogPage | 3973 |
| Address | 3985 |
| AdminAddress | 4024 |
| AddressInput | 4031 |
| Notification | 4058 |
| NotificationPage | 4085 |
| NotificationStatusUpdate | 4097 |
| Category | 4107 |
| CategoryAdmin | 4125 |
| CategoryInput | 4131 |
| Season | 4144 |
| SeasonAdmin | 4171 |
| SeasonInput | 4177 |
| GrandmaRef | 4195 |
| GrandmaAdminRef | 4205 |
| Grandma | 4211 |
| GrandmaPage | 4243 |
| GrandmaDetail | 4255 |
| GrandmaAdmin | 4272 |
| GrandmaAdminPage | 4298 |
| GrandmaInput | 4310 |
| Recipe | 4336 |
| RecipeAdmin | 4356 |
| RecipeInput | 4362 |
| VoiceMessage | 4374 |
| VoiceMessagePublic | 4404 |
| VoiceMessageInput | 4423 |
| ProductImage | 4439 |
| ProductImageInput | 4450 |
| ProductChannels | 4459 |
| Product | 4474 |
| AdminProduct | 4557 |
| ProductPage | 4575 |
| AdminProductPage | 4587 |
| ProductInput | 4599 |
| Box | 4659 |
| BoxItem | 4679 |
| BoxItemAdmin | 4700 |
| AdminBox | 4706 |
| BoxInput | 4716 |
| BoxItemInput | 4731 |
| DeliveryZone | 4748 |
| ShippingCountry | 4764 |
| DeliveryPeriod | 4780 |
| DeliveryAvailability | 4796 |
| PaymentMethod | 4832 |
| PublicSettings | 4848 |
| SystemSettings | 4858 |
| PaymentTransaction | 4880 |
| CreatePaymentRequest | 4920 |
| PaymentInitiation | 4940 |
| PaymentWebhookEvent | 4954 |
| Refund | 4972 |
| RefundInput | 4999 |
| OrderItemInput | 5016 |
| GiftDetailInput | 5031 |
| ShippingDetailInput | 5064 |
| EventDetailInput | 5096 |
| CheckoutRequest | 5130 |
| CreateOrderRequest | 5170 |
| OrderPreviewItem | 5185 |
| OrderPreview | 5205 |
| PriceChangedErrorResponse | 5248 |
| OrderItem | 5257 |
| OrderShippingDetail | 5279 |
| AdminOrderShippingDetail | 5312 |
| ShipmentInput | 5323 |
| OrderEventDetail | 5337 |
| AdminOrderEventDetail | 5366 |
| OrderGiftDetail | 5373 |
| AdminOrderGiftDetail | 5403 |
| OrderStatusHistory | 5412 |
| OrderStatusUpdateRequest | 5433 |
| AdminOrderUpdate | 5449 |
| OrderSummary | 5464 |
| OrderSummaryPage | 5507 |
| AdminOrderSummary | 5519 |
| AdminOrderSummaryPage | 5528 |
| Order | 5540 |
| AdminOrder | 5645 |
| Review | 5679 |
| ReviewInput | 5707 |
| SubscriptionPlan | 5720 |
| AdminSubscriptionPlan | 5769 |
| SubscriptionPlanPage | 5781 |
| AdminSubscriptionPlanPage | 5793 |
| SubscriptionPlanInput | 5805 |
| CreateSubscriptionRequest | 5847 |
| SubscriptionDelivery | 5867 |
| SubscriptionDeliveryPage | 5886 |
| SubscriptionDeliveryStatusUpdate | 5898 |
| SubscriptionCancellationRequest | 5910 |
| CancellationRequestPage | 5937 |
| Subscription | 5949 |
| AdminSubscription | 6033 |
| SubscriptionPage | 6048 |
| AdminSubscriptionPage | 6060 |
| UpcomingDelivery | 6072 |
| DashboardStats | 6094 |
| Dashboard | 6113 |
| SalesReport | 6149 |
| SubscriptionsReport | 6189 |
| GrandmaDuesReport | 6210 |
| SeasonPage | 6258 |
