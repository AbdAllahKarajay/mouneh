import { createBrowserRouter, Navigate } from "react-router-dom"
import { HomePage } from "@/features/home/HomePage"
import { ProductsPage } from "@/features/products/ProductsPage"
import { ProductDetailPage } from "@/features/product-detail/ProductDetailPage"
import { BoxDetailPage } from "@/features/box-detail/BoxDetailPage"
import { GrandmasPage } from "@/features/grandmas/GrandmasPage"
import { GrandmaDetailPage } from "@/features/grandma-detail/GrandmaDetailPage"
import { MainLayout } from "@/layouts/MainLayout"
import { SubscriptionsPage } from "@/features/subscriptions/SubscriptionsPage"
import { WeeklySubscriptionPage } from "@/features/subscriptions/WeeklySubscriptionPage"
import { WEEKLY_SHAM_PLAN } from "@/features/subscriptions/data"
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
      { path: WEEKLY_SHAM_PLAN.path, element: <WeeklySubscriptionPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
      { path: "events", element: <OccasionsPage /> },
    ],
  },
])
