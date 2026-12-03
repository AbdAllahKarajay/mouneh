# ENDPOINTS.md — فهرس swagger.yaml (مولَّد)

> مولَّد من `swagger.yaml` (v3.5.0) عبر `python -I docs/api/gen-endpoints-index.py`. لا تعدّله يدوياً.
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
| GET | `/admin/categories` | products.view \| products.create_edit | List all categories (incl. hidden) | 2136 |
| POST | `/admin/categories` | products.create_edit | Add a category | 2136 |
| PUT | `/admin/categories/{categoryId}` | products.create_edit | Update a category (name, active/hidden) | 2187 |
| GET | `/admin/products` | products.view | List products (any status) | 2306 |
| POST | `/admin/products` | products.create_edit | Create a product or a box | 2306 |
| GET | `/admin/products/{productId}` | products.view | Get a product (admin view) | 2391 |
| PUT | `/admin/products/{productId}` | products.create_edit | Update a product or box | 2391 |
| POST | `/admin/products/{productId}/images` | products.create_edit | Add a product image | 2441 |
| DELETE | `/admin/products/{productId}/images/{imageId}` | products.create_edit | Remove a product image | 2471 |
| GET | `/admin/seasons` | products.view \| products.create_edit | List seasons | 2223 |
| POST | `/admin/seasons` | products.create_edit | Create a season | 2223 |
| PUT | `/admin/seasons/{seasonId}` | products.create_edit | Update a season | 2272 |
| POST | `/admin/uploads/images` | products.create_edit \| subscriptions.manage_plans | Upload a product or subscription plan image | 2050 |

## Admin - Customers

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/customers` | customers.view | List customer accounts | 2891 |
| GET | `/admin/customers/{customerId}` | customers.view | Customer account with active addresses | 2922 |

## Admin - Dashboard

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/dashboard` | dashboard.view_stats \| dashboard.view_attention_orders \| dashboard.view_upcoming_deliveries | Dashboard home | 1329 |

## Admin - Grandmas

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/grandmas` | grandmas.view | List grandmas | 1691 |
| POST | `/admin/grandmas` | grandmas.create_edit | Add a grandma | 1691 |
| GET | `/admin/grandmas/{grandmaId}` | grandmas.view | Get a grandma (admin view) | 1750 |
| PUT | `/admin/grandmas/{grandmaId}` | grandmas.create_edit | Update a grandma | 1750 |
| PUT | `/admin/grandmas/{grandmaId}/grandma-of-month` | grandmas.set_of_month | Make this grandma the grandma of the month | 1802 |
| GET | `/admin/grandmas/{grandmaId}/recipes` | grandmas.view | List a grandma's recipes | 1827 |
| POST | `/admin/grandmas/{grandmaId}/recipes` | grandmas.create_edit | Add a recipe | 1827 |
| GET | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.view | List a grandma's voice messages (with QR uuid) | 1927 |
| POST | `/admin/grandmas/{grandmaId}/voice-messages` | grandmas.create_edit | Add a voice message | 1927 |
| PUT | `/admin/recipes/{recipeId}` | grandmas.create_edit | Update a recipe | 1878 |
| DELETE | `/admin/recipes/{recipeId}` | grandmas.create_edit | Delete a recipe | 1878 |
| POST | `/admin/uploads/audio` | grandmas.create_edit | Upload a grandma voice recording | 2094 |
| PUT | `/admin/voice-messages/{voiceMessageId}` | grandmas.create_edit | Update a voice message (incl. active/inactive) | 1979 |
| GET | `/admin/voice-messages/{voiceMessageId}/qr` | grandmas.view | Download a printable QR image for a voice message | 2014 |

## Admin - Orders

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/orders` | orders.view | All orders (single table, every type) | 1353 |
| GET | `/admin/orders/{orderId}` | orders.view | Order details (admin view) | 1439 |
| PATCH | `/admin/orders/{orderId}` | orders.manage_payment_shipping | Update delivery note or mark a cash order as paid | 1439 |
| POST | `/admin/orders/{orderId}/approve` | orders.accept_reject | Approve a pending order | 1498 |
| POST | `/admin/orders/{orderId}/cancel` | orders.cancel | Cancel an order with a reason | 1622 |
| POST | `/admin/orders/{orderId}/refunds` | orders.manage_payment_shipping | Record a refund (full or partial) | 1655 |
| POST | `/admin/orders/{orderId}/reject` | orders.accept_reject | Reject a pending order with a reason | 1523 |
| PUT | `/admin/orders/{orderId}/shipment` | orders.manage_payment_shipping | Record shipping company and tracking number | 1589 |
| POST | `/admin/orders/{orderId}/status` | orders.update_status | Advance the preparation or delivery status | 1556 |

## Admin - Reports

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/reports/grandma-dues` | reports.grandma_dues | Grandma dues report (manual settlement) | 3007 |
| GET | `/admin/reports/sales` | reports.orders_sales | Orders and sales report | 2948 |
| GET | `/admin/reports/subscriptions` | reports.subscriptions | Subscriptions report | 2984 |

## Admin - Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/admin/subscription-cancellation-requests` | subscriptions.view | List cancellation requests | 2724 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/approve` | subscriptions.update_delivery_status | Approve a cancellation request | 2752 |
| POST | `/admin/subscription-cancellation-requests/{requestId}/reject` | subscriptions.update_delivery_status | Reject a cancellation request | 2785 |
| GET | `/admin/subscription-deliveries` | subscriptions.view_deliveries | Subscription deliveries by date ("upcoming deliveries") | 2809 |
| PATCH | `/admin/subscription-deliveries/{deliveryId}` | subscriptions.update_delivery_status | Change a delivery's status | 2854 |
| GET | `/admin/subscription-plans` | subscriptions.view | List plans (any availability) | 2494 |
| POST | `/admin/subscription-plans` | subscriptions.manage_plans | Create a plan | 2494 |
| GET | `/admin/subscription-plans/{planId}` | subscriptions.view | Get a plan | 2558 |
| PUT | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Update a plan | 2558 |
| DELETE | `/admin/subscription-plans/{planId}` | subscriptions.manage_plans | Delete a plan | 2558 |
| GET | `/admin/subscriptions` | subscriptions.view | List customer subscriptions | 2626 |
| GET | `/admin/subscriptions/{subscriptionId}` | subscriptions.view | Subscription with deliveries, requests, transactions and refunds | 2669 |
| POST | `/admin/subscriptions/{subscriptionId}/refunds` | subscriptions.update_delivery_status | Record a subscription refund | 2691 |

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
| GET | `/orders` |  | My orders | 937 |
| POST | `/orders` |  | Create an order (unified checkout) | 937 |
| POST | `/orders/preview` |  | Re-validate the cart and price it (no order is created) | 906 |
| GET | `/orders/{orderId}` |  | My order details and timeline | 1019 |
| POST | `/orders/{orderId}/cancel` |  | Cancel my order | 1042 |

## Payments

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/payments` |  | Start or resume an electronic payment | 1075 |
| POST | `/payments/webhook` | public | Payment gateway callback (server-to-server) | 1147 |
| GET | `/payments/{paymentId}` |  | Get a payment transaction status | 1123 |

## Reviews

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| POST | `/orders/{orderId}/reviews` |  | Review selected products in a delivered order | 3288 |

## Subscriptions

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/subscription-plans` | public | List available plans | 1168 |
| GET | `/subscription-plans/{planId}` | public | Plan details | 1198 |
| GET | `/subscriptions` |  | My subscriptions (current and past) | 1219 |
| POST | `/subscriptions` |  | Subscribe to a plan | 1219 |
| GET | `/subscriptions/{subscriptionId}` |  | One of my subscriptions with deliveries | 1278 |
| POST | `/subscriptions/{subscriptionId}/cancellation-requests` |  | Request cancellation of my subscription | 1297 |

## Super Admin

| Method | Path | Permission | Summary | L |
|---|---|---|---|---|
| GET | `/super-admin/activity-logs` | role:super_admin | Admin activity log (newest first) | 3241 |
| GET | `/super-admin/admins` | role:super_admin | List admins | 3043 |
| POST | `/super-admin/admins` | role:super_admin | Add an admin | 3043 |
| GET | `/super-admin/admins/{adminId}` | role:super_admin | Get an admin with permissions | 3098 |
| PATCH | `/super-admin/admins/{adminId}` | role:super_admin | Edit or suspend / reactivate an admin | 3098 |
| PUT | `/super-admin/admins/{adminId}/permissions` | role:super_admin | Replace an admin's permissions | 3150 |
| GET | `/super-admin/payment-methods` | role:super_admin | List all payment methods (incl. inactive) | 3220 |
| GET | `/super-admin/permissions` | role:super_admin | Permission catalogue | 3181 |
| GET | `/super-admin/settings/system` | role:super_admin | Get all system settings | 3202 |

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
| Id | 3574 |
| Money | 3578 |
| Timestamp | 3585 |
| TimeOfDay | 3589 |
| PhoneNumber | 3593 |
| ErrorResponse | 3599 |
| ErrorDetail | 3623 |
| PageMeta | 3636 |
| OptionalReasonRequest | 3653 |
| RequiredReasonRequest | 3660 |
| UserRole | 3670 |
| UserStatus | 3676 |
| GrandmaStatus | 3681 |
| CategoryStatus | 3687 |
| SeasonStatus | 3692 |
| ProductStatus | 3699 |
| FulfillmentType | 3705 |
| AvailabilityLabel | 3710 |
| OrderType | 3717 |
| OrderStatus | 3723 |
| PaymentStatus | 3733 |
| PaymentMethodType | 3739 |
| PaymentTransactionStatus | 3744 |
| PlanType | 3750 |
| PlanAvailabilityStatus | 3755 |
| SubscriptionStatus | 3760 |
| SubscriptionDeliveryStatus | 3767 |
| CancellationRequestStatus | 3774 |
| VoiceMessageStatus | 3780 |
| PermissionKey | 3785 |
| NotificationStatus | 3815 |
| NotificationType | 3820 |
| EventType | 3829 |
| RegisterRequest | 3839 |
| LoginRequest | 3875 |
| PhoneRequest | 3887 |
| OtpVerifyRequest | 3895 |
| OtpSentResponse | 3910 |
| ResetTokenResponse | 3920 |
| ResetPasswordRequest | 3927 |
| ChangePasswordRequest | 3945 |
| AuthResponse | 3964 |
| RefreshTokenRequest | 3984 |
| UpdateProfileRequest | 3993 |
| User | 4008 |
| MyProfile | 4037 |
| UserPage | 4055 |
| CustomerDetail | 4067 |
| Permission | 4078 |
| PermissionAssignment | 4116 |
| AdminUser | 4127 |
| AdminUserPage | 4139 |
| AdminCreateInput | 4151 |
| AdminUpdateInput | 4180 |
| ActivityLog | 4202 |
| ActivityLogPage | 4226 |
| Address | 4238 |
| AdminAddress | 4277 |
| AddressInput | 4284 |
| Notification | 4311 |
| NotificationPage | 4338 |
| NotificationStatusUpdate | 4350 |
| Category | 4360 |
| CategoryAdmin | 4378 |
| CategoryInput | 4387 |
| Season | 4403 |
| SeasonAdmin | 4430 |
| SeasonInput | 4436 |
| GrandmaRef | 4454 |
| GrandmaAdminRef | 4464 |
| Grandma | 4470 |
| GrandmaPage | 4496 |
| GrandmaDetail | 4508 |
| GrandmaAdmin | 4525 |
| GrandmaAdminPage | 4551 |
| GrandmaInput | 4563 |
| Recipe | 4589 |
| RecipeAdmin | 4609 |
| RecipeInput | 4615 |
| VoiceMessage | 4627 |
| VoiceMessagePublic | 4663 |
| VoiceMessageInput | 4688 |
| MediaUploadResult | 4704 |
| ProductImage | 4713 |
| ProductImageInput | 4724 |
| ProductChannels | 4733 |
| Product | 4748 |
| AdminProduct | 4831 |
| ProductPage | 4849 |
| AdminProductPage | 4861 |
| ProductInput | 4873 |
| Box | 4933 |
| BoxItem | 4953 |
| BoxItemAdmin | 4974 |
| AdminBox | 4980 |
| BoxInput | 4990 |
| BoxItemInput | 5005 |
| DeliveryZone | 5022 |
| ShippingCountry | 5038 |
| DeliveryPeriod | 5054 |
| DeliveryAvailability | 5070 |
| PaymentMethod | 5106 |
| PublicSettings | 5122 |
| SystemSettings | 5132 |
| PaymentTransaction | 5154 |
| CustomerOrderPaymentTransaction | 5194 |
| CreatePaymentRequest | 5232 |
| PaymentInitiation | 5252 |
| PaymentWebhookEvent | 5277 |
| Refund | 5295 |
| CustomerOrderRefund | 5322 |
| RefundInput | 5349 |
| OrderItemInput | 5366 |
| GiftDetailInput | 5381 |
| ShippingDetailInput | 5414 |
| EventDetailInput | 5448 |
| CheckoutRequest | 5482 |
| CreateOrderRequest | 5527 |
| OrderPreviewItem | 5543 |
| OrderPreview | 5563 |
| PriceChangedErrorResponse | 5608 |
| OrderItem | 5619 |
| OrderShippingDetail | 5652 |
| AdminOrderShippingDetail | 5685 |
| ShipmentInput | 5696 |
| OrderEventDetail | 5710 |
| AdminOrderEventDetail | 5739 |
| OrderGiftDetail | 5746 |
| AdminOrderGiftDetail | 5776 |
| OrderStatusHistory | 5785 |
| OrderStatusUpdateRequest | 5806 |
| AdminOrderUpdate | 5822 |
| OrderSummary | 5837 |
| OrderSummaryPage | 5882 |
| AdminOrderSummary | 5894 |
| AdminOrderSummaryPage | 5903 |
| Order | 5915 |
| AdminOrder | 6023 |
| Review | 6065 |
| OrderReviewsInput | 6096 |
| SubscriptionPlan | 6122 |
| AdminSubscriptionPlan | 6171 |
| SubscriptionPlanPage | 6182 |
| AdminSubscriptionPlanPage | 6194 |
| SubscriptionPlanInput | 6206 |
| CreateSubscriptionRequest | 6247 |
| SubscriptionDelivery | 6267 |
| SubscriptionDeliveryPage | 6286 |
| SubscriptionDeliveryStatusUpdate | 6298 |
| SubscriptionCancellationRequest | 6310 |
| CancellationRequestPage | 6337 |
| Subscription | 6349 |
| AdminSubscription | 6433 |
| SubscriptionPage | 6448 |
| AdminSubscriptionPage | 6460 |
| UpcomingDelivery | 6472 |
| DashboardStats | 6494 |
| Dashboard | 6513 |
| SalesReport | 6549 |
| SubscriptionsReport | 6589 |
| GrandmaDuesReport | 6610 |
| SeasonPage | 6658 |
