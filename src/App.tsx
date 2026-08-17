import { HashRouter, Outlet, Route, Routes } from "react-router-dom";
import { StoreProvider, useStore } from "./lib/store";
import { Storefront } from "./components/layout";
import { ToastHost } from "./components/ui";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductPage from "./pages/Product";
import { CartPage, CheckoutPage, ConfirmationPage } from "./pages/CartCheckout";
import { AccountLayout, ForgotPage, LoginPage, RegisterPage, WishlistPage } from "./pages/Account";
import { AboutPage, ContactPage, FaqPage, NotFoundPage, PrivacyPage, ReturnsPage, SearchPage, ShippingPage, TermsPage } from "./pages/StaticPages";
import AdminPage from "./pages/Admin";

function Shell() {
  return (
    <Storefront>
      <Outlet />
    </Storefront>
  );
}

function Toaster() {
  const { toasts, dismissToast } = useStore();
  return <ToastHost toasts={toasts} dismiss={dismissToast} />;
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Toaster />
        <Routes>
          <Route element={<Shell />}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:category" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation/:id" element={<ConfirmationPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/shipping" element={<ShippingPage />} />
            <Route path="/returns" element={<ReturnsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPage />} />
            <Route path="/account/*" element={<AccountLayout />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
}
