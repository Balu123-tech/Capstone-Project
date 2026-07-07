import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

import HomePage       from './pages/HomePage';
import CataloguePage  from './pages/CataloguePage';
import BookDetailPage from './pages/BookDetailPage';
import CartPage       from './pages/CartPage';
import CheckoutPage   from './pages/CheckoutPage';
import PaymentPage    from './pages/PaymentPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrdersPage     from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import WishlistPage   from './pages/WishlistPage';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import ProfilePage    from './pages/ProfilePage';
import NotFoundPage   from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      {/* ── Auth routes (no nav) ─────────────────────────── */}
      <Route element={<AuthLayout />}>
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* ── Main app routes (with nav) ───────────────────── */}
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/catalogue"        element={<CataloguePage />} />
        <Route path="/books/:bookId"    element={<BookDetailPage />} />

        {/* Protected routes — require login */}
        <Route element={<ProtectedRoute />}>
          <Route path="/cart"                    element={<CartPage />} />
          <Route path="/checkout"                element={<CheckoutPage />} />
          <Route path="/payment"                 element={<PaymentPage />} />
          <Route path="/order-confirmation"      element={<OrderConfirmationPage />} />
          <Route path="/orders"                  element={<OrdersPage />} />
          <Route path="/orders/:orderId"         element={<OrderDetailPage />} />
          <Route path="/wishlist"                element={<WishlistPage />} />
          <Route path="/profile"                 element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*"    element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
