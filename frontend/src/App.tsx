import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { StoreLayout } from '@/components/layout/StoreLayout';
import { HomePage } from '@/pages/HomePage';
import { CatalogPage } from '@/pages/CatalogPage';
import { ProductPage } from '@/pages/ProductPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { AccountPage } from '@/pages/account/AccountPage';
import { OrdersPage } from '@/pages/account/OrdersPage';
import { OrderDetailPage } from '@/pages/account/OrderDetailPage';
import { DashboardPage } from '@/pages/admin/DashboardPage';
import { ProductsPage } from '@/pages/admin/ProductsPage';
import { ProductFormPage } from '@/pages/admin/ProductFormPage';
import { CategoriesPage } from '@/pages/admin/CategoriesPage';
import { OrdersPage as AdminOrdersPage } from '@/pages/admin/OrdersPage';
import { OrderDetailPage as AdminOrderDetailPage } from '@/pages/admin/OrderDetailPage';
import { SettingsPage } from '@/pages/admin/SettingsPage';
import { UsersPage } from '@/pages/admin/UsersPage';
import { SalesReportPage } from '@/pages/admin/SalesReportPage';

export function App() {
  return (
    <ToastProvider>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <Routes>
              <Route element={<StoreLayout />}>
                <Route index element={<HomePage />} />
                <Route path="produtos" element={<CatalogPage />} />
                <Route path="produto/:slug" element={<ProductPage />} />
                <Route path="carrinho" element={<CartPage />} />
                <Route
                  path="checkout"
                  element={
                    <ProtectedRoute customerOnly>
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="minha-conta"
                  element={
                    <ProtectedRoute>
                      <AccountPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="meus-pedidos"
                  element={
                    <ProtectedRoute customerOnly>
                      <OrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="meus-pedidos/:id"
                  element={
                    <ProtectedRoute customerOnly>
                      <OrderDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route element={<AuthLayout />}>
                <Route path="login" element={<LoginPage />} />
                <Route path="cadastro" element={<RegisterPage />} />
                <Route path="esqueci-minha-senha" element={<ForgotPasswordPage />} />
                <Route path="redefinir-senha" element={<ResetPasswordPage />} />
              </Route>

              <Route
                path="admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="produtos" element={<ProductsPage />} />
                <Route path="produtos/novo" element={<ProductFormPage />} />
                <Route path="produtos/:id" element={<ProductFormPage />} />
                <Route path="categorias" element={<CategoriesPage />} />
                <Route path="pedidos" element={<AdminOrdersPage />} />
                <Route path="pedidos/:id" element={<AdminOrderDetailPage />} />
                <Route path="usuarios" element={<UsersPage />} />
                <Route path="relatorios-vendas" element={<SalesReportPage />} />
                <Route path="configuracoes" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Routes>
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
