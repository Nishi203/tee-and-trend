import React, { useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { SearchModal } from './components/SearchModal';
import { AccountModal } from './components/AccountModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { QuickViewModal } from './components/QuickViewModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { GoogleLoginModal } from './components/GoogleLoginModal';
import { Toast } from './components/Toast';

// Pages
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { Collections } from './pages/Collections';
import { NewArrivals } from './pages/NewArrivals';
import { About } from './pages/About';
import { ProductDetail } from './pages/ProductDetail';
import { CheckoutModal } from './pages/CheckoutModal';
import { AdminDashboard } from './pages/AdminDashboard';

const MainLayout = () => {
  const { currentView, navigateTo, isAdminLoggedIn, setIsAdminLoginModalOpen } = useStore();

  // If in admin view, verify admin is authenticated (rajsolanki23726@gmail.com / Raj@23726)
  if (currentView === 'admin') {
    if (!isAdminLoggedIn) {
      // Redirect unauthorized users to customer home and trigger admin login
      setTimeout(() => {
        navigateTo('home');
        setIsAdminLoginModalOpen(true);
      }, 0);
      return null;
    }
    return (
      <div className="min-h-screen bg-gray-900">
        <AdminDashboard />
        <Toast />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F2F4] text-gray-900 transition-colors duration-200">
      {/* Top Announcement Bar */}
      <AnnouncementBar />

      {/* Modern Amazon / Flipkart / Myntra Sticky Mega Navigation Bar */}
      <Navbar />

      {/* Dynamic View / Page */}
      <main className="flex-grow">
        {currentView === 'home' && <Home />}
        {currentView === 'shop' && <Shop />}
        {currentView === 'collections' && <Collections />}
        {currentView === 'new-arrivals' && <NewArrivals />}
        {currentView === 'about' && <About />}
        {currentView === 'product-detail' && <ProductDetail />}
      </main>

      {/* Commercial E-Commerce Footer */}
      <Footer />

      {/* Global Slide-overs, Drawers and Modals */}
      <CartDrawer />
      <WishlistDrawer />
      <SearchModal />
      <AccountModal />
      <SizeGuideModal />
      <QuickViewModal />
      <CheckoutModal />
      <AdminLoginModal />
      <GoogleLoginModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainLayout />
    </StoreProvider>
  );
}
