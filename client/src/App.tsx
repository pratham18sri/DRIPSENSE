import React from 'react';
import { Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import { FloatingHeader } from './components/FloatingHeader.js';
import { CartDrawer } from './components/CartDrawer.js';
import { SearchDrawer } from './components/SearchDrawer.js';
import { EditorialFooter } from './components/EditorialFooter.js';
import { ScrollToTop } from './components/ScrollToTop.js';
import { CustomerGuard, OwnerGuard } from './components/RouteGuards.js';
import { StorefrontProvider, useStorefront } from './context/StorefrontContext.js';
import { AboutPage } from './pages/AboutPage.js';

// Storefront Pages
import { HomePage } from './pages/HomePage.js';
import { ShopPage } from './pages/ShopPage.js';
import { ProductDetailPage } from './pages/ProductDetailPage.js';
import { NewArrivalsPage } from './pages/NewArrivalsPage.js';
import { DropsPage } from './pages/DropsPage.js';
import { WishlistPage } from './pages/WishlistPage.js';
import { CartPage } from './pages/CartPage.js';
import { CheckoutPage } from './pages/CheckoutPage.js';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { RegisterPage } from './pages/RegisterPage.js';
import { VerifyEmailPage } from './pages/VerifyEmailPage.js';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.js';
import { ResetPasswordPage } from './pages/ResetPasswordPage.js';
import { AccountPage } from './pages/AccountPage.js';
import { ContactPage } from './pages/ContactPage.js';
import { PoliciesPage } from './pages/PoliciesPage.js';

// Owner Console Pages (18 Operational Modules)
import { OwnerLoginPage } from './pages/owner/OwnerLoginPage.js';
import { OwnerLayout } from './pages/owner/OwnerLayout.js';
import { OwnerOverviewPage } from './pages/owner/OwnerOverviewPage.js';
import { OwnerProductsPage } from './pages/owner/OwnerProductsPage.js';
import { OwnerCategoriesPage } from './pages/owner/OwnerCategoriesPage.js';
import { OwnerCollectionsPage } from './pages/owner/OwnerCollectionsPage.js';
import { OwnerSizesPage } from './pages/owner/OwnerSizesPage.js';
import { OwnerInventoryPage } from './pages/owner/OwnerInventoryPage.js';
import { OwnerOrdersPage } from './pages/owner/OwnerOrdersPage.js';
import { OwnerPaymentsPage } from './pages/owner/OwnerPaymentsPage.js';
import { OwnerCustomersPage } from './pages/owner/OwnerCustomersPage.js';
import { OwnerReturnsPage } from './pages/owner/OwnerReturnsPage.js';
import { OwnerCustomerRequestsPage } from './pages/owner/OwnerCustomerRequestsPage.js';
import { OwnerDeliveryPage } from './pages/owner/OwnerDeliveryPage.js';
import { OwnerDiscountsPage } from './pages/owner/OwnerDiscountsPage.js';
import { OwnerContentPage } from './pages/owner/OwnerContentPage.js';
import { OwnerMediaPage } from './pages/owner/OwnerMediaPage.js';
import { OwnerSettingsPage } from './pages/owner/OwnerSettingsPage.js';
import { OwnerSecurityPage } from './pages/owner/OwnerSecurityPage.js';
import { OwnerAuditPage } from './pages/owner/OwnerAuditPage.js';

const StorefrontLayoutInner: React.FC = () => {
  const location = useLocation();
  const isDrops = location.pathname === '/drops';
  const { settings } = useStorefront();
  const texCfg = settings.backgroundTexture;
  const textureActive = texCfg?.enabled !== false && Boolean(texCfg?.textureUrl);
  const textureUrl = texCfg?.textureUrl || '/textures/charcoal-texture.webp';
  const overlayOpacity = Math.min(0.9, Math.max(0, texCfg?.overlayOpacity ?? 0.42));

  return (
    <div
      className={`relative bg-[#101010] text-raw-cream flex flex-col font-sans selection:bg-raw-accent selection:text-white ${
        isDrops ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Shared Storefront Charcoal Textured Surface (Lightweight cached pattern + dark readability veil) */}
      {textureActive && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              backgroundImage: `url("${textureUrl}")`,
              backgroundRepeat: 'repeat',
              backgroundSize: '1400px auto',
              backgroundPosition: 'top center',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{ backgroundColor: `rgba(12, 12, 12, ${overlayOpacity})` }}
          />
        </>
      )}

      <div className={`relative z-10 flex flex-col flex-1 ${isDrops ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : ''}`}>
        <FloatingHeader />
        <CartDrawer />
        <SearchDrawer />
        <div className={`flex-1 ${isDrops ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : ''}`}>
          <Outlet />
        </div>
        {!isDrops && <EditorialFooter />}
      </div>
    </div>
  );
};

const StorefrontLayout: React.FC = () => (
  <StorefrontProvider>
    <StorefrontLayoutInner />
  </StorefrontProvider>
);

export const App: React.FC = () => {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Customer Storefront Layout */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/sale" element={<ShopPage forcedSaleOnly={true} />} />
          <Route path="/new" element={<NewArrivalsPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/drops" element={<DropsPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-confirmation/:reference" element={<OrderConfirmationPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/account"
            element={
              <CustomerGuard>
                <AccountPage />
              </CustomerGuard>
            }
          />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/policies" element={<PoliciesPage />} />
        </Route>

        {/* Owner Console Routes */}
        <Route path="/owner/login" element={<OwnerLoginPage />} />
        <Route
          path="/owner"
          element={
            <OwnerGuard>
              <OwnerLayout />
            </OwnerGuard>
          }
        >
          <Route index element={<OwnerOverviewPage />} />
          <Route path="overview" element={<OwnerOverviewPage />} />
          <Route path="products" element={<OwnerProductsPage />} />
          <Route path="drops" element={<OwnerCollectionsPage initialTab="drops" />} />
          <Route path="categories" element={<OwnerCategoriesPage />} />
          <Route path="collections" element={<OwnerCollectionsPage />} />
          <Route path="sizes" element={<OwnerSizesPage />} />
          <Route path="inventory" element={<OwnerInventoryPage />} />
          <Route path="orders" element={<OwnerOrdersPage />} />
          <Route path="payments" element={<OwnerPaymentsPage />} />
          <Route path="customers" element={<OwnerCustomersPage />} />
          <Route path="returns" element={<OwnerReturnsPage />} />
          <Route path="customer-requests" element={<OwnerCustomerRequestsPage />} />
          <Route path="delivery" element={<OwnerDeliveryPage />} />
          <Route path="discounts" element={<OwnerDiscountsPage />} />
          <Route path="content" element={<OwnerContentPage />} />
          <Route path="media" element={<OwnerMediaPage />} />
          <Route path="settings" element={<OwnerSettingsPage />} />
          <Route path="security" element={<OwnerSecurityPage />} />
          <Route path="audit" element={<OwnerAuditPage />} />
        </Route>

        {/* Admin alias redirects for convenience */}
        <Route path="/admin" element={<Navigate to="/owner" replace />} />
        <Route path="/admin/login" element={<Navigate to="/owner/login" replace />} />
        <Route path="/admin/*" element={<Navigate to="/owner" replace />} />

        {/* Fallback 404 */}
        <Route
          path="*"
          element={
            <div className="min-h-screen bg-raw-bg flex flex-col items-center justify-center text-raw-cream p-4 text-center font-mono">
              <span className="text-raw-accent font-bold text-xs uppercase tracking-widest block mb-2">
                404 // NOT FOUND
              </span>
              <h1 className="font-display font-black text-6xl uppercase tracking-tighter mb-4">
                GARMENT RETRACTED
              </h1>
              <p className="text-raw-muted text-xs max-w-sm mb-6">
                The requested URL or editorial asset does not exist in the atelier register.
              </p>
              <a
                href="/"
                className="px-6 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest"
              >
                RETURN TO STOREFRONT
              </a>
            </div>
          }
        />
      </Routes>
    </>
  );
};
