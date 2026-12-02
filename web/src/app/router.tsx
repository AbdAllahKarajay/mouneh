import { createBrowserRouter, Navigate } from "react-router-dom"
import { HomePage } from "@/features/home/HomePage"
import { ProductsPage } from "@/features/products/ProductsPage"
import { ProductDetailPage } from "@/features/product-detail/ProductDetailPage"
import { BoxDetailPage } from "@/features/box-detail/BoxDetailPage"
import { GrandmasPage } from "@/features/grandmas/GrandmasPage"
import { GrandmaDetailPage } from "@/features/grandma-detail/GrandmaDetailPage"
import { MainLayout } from "@/layouts/MainLayout"
import { SubscriptionsPage } from "@/features/subscriptions/SubscriptionsPage"
import { GuestOnly } from "@/shared/auth/GuestOnly" // Part B (E4)
import { LoginPage } from "@/features/auth/pages/LoginPage" // Part B (E4)
import { RegisterPage } from "@/features/auth/pages/RegisterPage" // Part B (E4)
import { ForgotPasswordPage } from "@/features/auth/pages/ForgotPasswordPage" // Part B (E4)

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
      { path: "*", element: <Navigate to="/" replace /> },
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
