import { createBrowserRouter, Navigate } from "react-router-dom"
import { HomePage } from "@/features/home/HomePage"
import { ProductsPage } from "@/features/products/ProductsPage"
import { ProductDetailPage } from "@/features/productDetail/ProductDetailPage"
import { BoxDetailPage } from "@/features/box-detail/BoxDetailPage"
import { GrandmasPage } from "@/features/grandmas/GrandmasPage"
import { MainLayout } from "@/layouts/MainLayout"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "products", element: <ProductsPage /> },
      { path: "products/:productId", element: <ProductDetailPage /> },
      { path: "boxes/:boxId", element: <BoxDetailPage /> },
      { path: "grandmas", element: <GrandmasPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
])