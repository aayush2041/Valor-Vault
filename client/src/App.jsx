import React, { useEffect } from 'react';
import { useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import MobileBottomNav from './components/MobileBottomNav';
import Toast from './components/Toast';

import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProcessPage from './pages/ProcessPage';
import ContactPage from './pages/ContactPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentPage from './pages/PaymentPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import DigitalDeliveryPage from './pages/DigitalDeliveryPage';
import AccountDashboardPage from './pages/AccountDashboardPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import CustomerSupportPage from './pages/CustomerSupportPage';
import LegalPage from './pages/LegalPage';

const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage'));

export default function App() {
  const { currentRoute, navigate } = useStore();

  // Listen to browser hash changes for back/forward navigation and deep links
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) {
        navigate('home');
        return;
      }

      const parts = hash.split('/');
      const page = parts[0];
      const param = parts[1];

      if (page === 'games' || page === 'catalog') {
        navigate('catalog', { category: param || 'all' });
      } else if (page === 'product' && param) {
        navigate('product', { id: param });
      } else if (page === 'orders') {
        navigate('orders', { id: param });
      } else if (page === 'delivery' && param) {
        navigate('delivery', { id: param });
      } else if (page === 'account') {
        navigate('account', { tab: param || 'overview' });
      } else if (page === 'wishlist') {
        navigate('account', { tab: 'wishlist' });
      } else if (page === 'payment') {
        navigate('payment', { orderId: param, orderNumber: param });
      } else if (
        [
          'home',
          'catalog',
          'process',
          'contact',
          'cart',
          'checkout',
          'login',
          'signup',
          'support',
          'terms',
          'privacy',
          'refund-policy',
          'acceptable-use',
          'admin'
        ].includes(page)
      ) {
        navigate(page);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [navigate]);

  // Dynamic SEO Page Titles and Canonical Updates
  useEffect(() => {
    const titles = {
      home: 'ValorVault — Premium Digital Gaming Marketplace',
      catalog: 'Verified Game Accounts & Digital Goods Catalog | ValorVault',
      games: 'Verified Game Accounts & Digital Goods Catalog | ValorVault',
      product: 'Verified Digital Asset Details | ValorVault',
      process: 'How It Works — Buyer Escrow Protection & Instant Vault Delivery | ValorVault',
      contact: '24/7 Support Desk & Live Assistance | ValorVault',
      cart: 'Your Shopping Cart | ValorVault',
      checkout: 'Secure Escrow Checkout | ValorVault',
      payment: 'Payment & UTR Reconciliation | ValorVault',
      orders: 'Order Tracking & Vault History | ValorVault',
      tracking: 'Order Tracking & Vault History | ValorVault',
      delivery: 'Instant Digital Vault Delivery | ValorVault',
      account: 'Customer Account & Vault Overview | ValorVault',
      login: 'Sign In to Your Account | ValorVault',
      signup: 'Create a ValorVault Account | ValorVault',
      support: 'Customer Support & Help Center | ValorVault',
      terms: 'Terms of Service | ValorVault',
      privacy: 'Privacy & Security Policy | ValorVault',
      'refund-policy': 'Buyer Protection & Refund Policy | ValorVault',
      'acceptable-use': 'Acceptable Use Policy | ValorVault',
      admin: 'Master Admin Console | ValorVault'
    };

    const newTitle = titles[currentRoute.page] || 'ValorVault — Premium Digital Gaming Marketplace';
    document.title = newTitle;

    // Update canonical link element
    let canonical = document.querySelector("link[rel='canonical']");
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', window.location.href.split('#')[0] + (window.location.hash || ''));
  }, [currentRoute.page]);

  const renderCurrentPage = () => {
    switch (currentRoute.page) {
      case 'games':
      case 'catalog':
        return <CatalogPage />;
      case 'product':
        return <ProductDetailPage />;
      case 'process':
        return <ProcessPage />;
      case 'contact':
        return <ContactPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'payment':
        return <PaymentPage />;
      case 'orders':
      case 'tracking':
        return <OrderTrackingPage />;
      case 'delivery':
        return <DigitalDeliveryPage />;
      case 'account':
      case 'customer-dashboard':
        return <AccountDashboardPage />;
      case 'login':
        return <LoginPage />;
      case 'signup':
        return <SignupPage />;
      case 'support':
        return <CustomerSupportPage />;
      case 'terms':
      case 'privacy':
      case 'refund-policy':
      case 'acceptable-use':
      case 'legal':
        return <LegalPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#10141D] text-[#94A3B8] flex flex-col font-sans selection:bg-[#FFB800] selection:text-[#10141D] pb-16 sm:pb-0 overflow-x-hidden">
      {/* Global Navbar */}
      <Navbar />

      {/* Page View */}
      <main className="flex-1">
        <React.Suspense fallback={
          <div className="min-h-[50vh] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-[#FFB800] border-t-transparent rounded-full animate-spin" />
          </div>
        }>
          {renderCurrentPage()}
        </React.Suspense>
      </main>

      {/* Slide-out Cart Drawer */}
      <CartDrawer />

      {/* Required Auth Modal */}
      <AuthModal />

      {/* Toast Notification Container */}
      <Toast />

      {/* Mobile Bottom Navigation */}
      {currentRoute.page !== 'admin' && <MobileBottomNav />}

      {/* Global Footer */}
      {currentRoute.page !== 'admin' && <Footer />}
    </div>
  );
}
