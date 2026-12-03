import { createBrowserRouter, Navigate, replace, type LoaderFunctionArgs } from "react-router-dom"
import { HomePage } from "@/features/home/HomePage"
import { ProductsPage } from "@/features/products/ProductsPage"
import { ProductDetailPage } from "@/features/product-detail/ProductDetailPage"
import { BoxDetailPage } from "@/features/box-detail/BoxDetailPage"
import { GrandmasPage } from "@/features/grandmas/GrandmasPage"
import { GrandmaDetailPage } from "@/features/grandma-detail/GrandmaDetailPage"
import { MainLayout } from "@/layouts/MainLayout"
import { SubscriptionsPage } from "@/features/subscriptions/SubscriptionsPage"
import { SubscriptionDetailPage } from "@/features/subscriptions/SubscriptionDetailPage"
import { SubscriptionCheckoutPage } from "@/features/subscriptions/SubscriptionCheckoutPage"
import { SubscriptionPaymentPage } from "@/features/subscriptions/SubscriptionPaymentPage"
import { ROUTES } from "@/lib/routes"
import { OccasionsPage } from "@/features/occasions/OccasionsPage"
import { GuestOnly } from "@/shared/auth/GuestOnly" // Part B (E4)
import { LoginPage } from "@/features/auth/pages/LoginPage" // Part B (E4)
import { RegisterPage } from "@/features/auth/pages/RegisterPage" // Part B (E4)
import { ForgotPasswordPage } from "@/features/auth/pages/ForgotPasswordPage" // Part B (E4)
import { GuestPage } from "@/features/auth/pages/GuestPage" // Part B (E4)
import { RequireAuth } from "@/shared/auth/RequireAuth" // Part B (E4)
import { CartPage } from "@/features/cart/pages/CartPage" // Part B (E4)
import { CheckoutPage } from "@/features/checkout/pages/CheckoutPage" // Part B (E4)
import { PaymentReturnPage } from "@/features/payments/PaymentReturnPage"
import { AccountLayout } from "@/features/account/components/AccountLayout" // Part B (E4)
import { ProfilePage } from "@/features/account/pages/ProfilePage" // Part B (E4)
import { AddressesPage } from "@/features/account/pages/AddressesPage" // Part B (E4)
import { OrdersPage } from "@/features/orders/pages/OrdersPage" // Part B (E4)
import { OrderDetailsPage } from "@/features/orders/pages/OrderDetailsPage" // Part B (E4)
import { NotificationsPage } from "@/features/notifications/pages/NotificationsPage" // Part B (E4)
import { MySubscriptionsPage } from "@/features/my-subscriptions/pages/MySubscriptionsPage" // Part B (E4)
import { SubscriptionDetailsPage } from "@/features/my-subscriptions/pages/SubscriptionDetailsPage" // Part B (E4)
import { ShippingPage } from "@/features/shipping/ShippingPage"
import { VoiceMessagePage } from "@/features/grandma-detail/VoiceMessagePage"

function redirectLegacyOrders({ params: { orderId }, request }: LoaderFunctionArgs) {
  const { search } = new URL(request.url)
  const pathname = orderId ? "/account/orders/" + encodeURIComponent(orderId) : "/account/orders"
  return replace(pathname + search)
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "products", element: <ProductsPage /> },
      { path: ROUTES.shipping, element: <ShippingPage /> },
      { path: "boxes", element: <Navigate to={ROUTES.boxes} replace /> },
      { path: "products/boxes/:boxId", element: <BoxDetailPage /> },
      { path: "products/:productId", element: <ProductDetailPage /> },
      { path: "grandmas", element: <GrandmasPage /> },
      { path: "grandmas/:grandmaId", element: <GrandmaDetailPage /> },
      { path: "subscriptions", element: <SubscriptionsPage /> },
      { path: "subscriptions/:planId", element: <SubscriptionDetailPage /> },
      { path: "voice-messages/:uuid", element: <VoiceMessagePage /> },
      { path: "orders/:orderId?", loader: redirectLegacyOrders },
      { path: "*", element: <Navigate to="/" replace /> },
      { path: "events", element: <OccasionsPage /> },
      { path: "cart", element: <CartPage /> }, // Part B (E4)
      {
        element: <RequireAuth />, // Part B (E4)
        children: [
          { path: "checkout", element: <CheckoutPage /> },
          { path: "checkout/payment-return", element: <PaymentReturnPage /> },
          { path: "subscriptions/:planId/checkout", element: <SubscriptionCheckoutPage /> },
          { path: ROUTES.subscriptionPayment(":planId"), element: <SubscriptionPaymentPage /> },
        ],
      },
      {
        element: <RequireAuth guest={<GuestPage />} />, // Part B: visitors see the guest screen, not a redirect
        children: [
          { path: "notifications", element: <NotificationsPage /> },
          {
            path: "account",
            element: <AccountLayout />,
            children: [
              { index: true, element: <ProfilePage /> },
              { path: "addresses", element: <AddressesPage /> },
              { path: "orders", element: <OrdersPage /> },
              { path: "orders/:orderId", element: <OrderDetailsPage /> },
              { path: "subscriptions", element: <MySubscriptionsPage /> },
              { path: "subscriptions/:subscriptionId", element: <SubscriptionDetailsPage /> },
              { path: "notifications", element: <Navigate to="/notifications" replace /> },
            ],
          },
        ],
      },
    ],
  },
  // Part B (E4): auth pages are full-screen in Figma — no Header/Footer, so they sit outside MainLayout.
  {
    element: <GuestOnly />, // logged-in customers are redirected away from these two
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
    ],
  },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
])
