import { createBrowserRouter, Navigate } from "react-router-dom"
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

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "products", element: <ProductsPage /> },
      { path: "products/boxes/:boxId", element: <BoxDetailPage /> },
      { path: "products/:productId", element: <ProductDetailPage /> },
      { path: "grandmas", element: <GrandmasPage /> },
      { path: "grandmas/:grandmaId", element: <GrandmaDetailPage /> },
      { path: "subscriptions", element: <SubscriptionsPage /> },
      { path: "subscriptions/:planId", element: <SubscriptionDetailPage /> },
      { path: "subscriptions/:planId/checkout", element: <SubscriptionCheckoutPage /> },
      { path: ROUTES.subscriptionPayment(":planId"), element: <SubscriptionPaymentPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
      { path: "events", element: <OccasionsPage /> },
    ],
  },
])
