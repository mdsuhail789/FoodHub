import { createBrowserRouter, Outlet } from "react-router-dom";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import { PageContainer } from "../components/layout/PageContainer";
import { ChangePasswordPage } from "../features/auth/ChangePasswordPage";
import { ForgotPasswordPage } from "../features/auth/ForgotPasswordPage";
import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
import { ResetPasswordPage } from "../features/auth/ResetPasswordPage";
import { CartDrawer } from "../features/cart/CartDrawer";
import { FoodsPage } from "../features/foods/FoodsPage";
import { MyOrdersPage } from "../features/orders/MyOrdersPage";
import { ManageMenuPage } from "../features/owner/ManageMenuPage";
import { ManageOrdersPage } from "../features/owner/ManageOrdersPage";
import { ManageRestaurantsPage } from "../features/owner/ManageRestaurantsPage";
import { OwnerDashboardPage } from "../features/owner/OwnerDashboardPage";
import { OwnerLayout } from "../features/owner/OwnerLayout";
import { PlatformAnalyticsPage } from "../features/owner/PlatformAnalyticsPage";
import { HomePage } from "../features/restaurants/HomePage";
import { RestaurantDetailPage } from "../features/restaurants/RestaurantDetailPage";
import { ProtectedRoute } from "./ProtectedRoute";

function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <PageContainer>
        <Outlet />
      </PageContainer>
      <Footer />
      <CartDrawer />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "foods", element: <FoodsPage /> },
      { path: "restaurants/:id", element: <RestaurantDetailPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      { path: "forgot-password", element: <ForgotPasswordPage /> },
      { path: "reset-password", element: <ResetPasswordPage /> },
      {
        path: "change-password",
        element: (
          <ProtectedRoute allowedRoles={["customer", "owner"]}>
            <ChangePasswordPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "orders",
        element: (
          <ProtectedRoute allowedRoles={["customer"]}>
            <MyOrdersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "platform-analytics",
        element: (
          <ProtectedRoute allowedRoles={["customer", "owner"]}>
            <PlatformAnalyticsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "owner",
        element: (
          <ProtectedRoute allowedRoles={["owner"]}>
            <OwnerLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <OwnerDashboardPage /> },
          { path: "restaurants", element: <ManageRestaurantsPage /> },
          { path: "menu", element: <ManageMenuPage /> },
          { path: "orders", element: <ManageOrdersPage /> },
        ],
      },
    ],
  },
]);
