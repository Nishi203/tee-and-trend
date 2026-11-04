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
  const { currentView, theme } = useStore();

  // If in admin view, render dedicated admin portal without consumer navbar/footer
  if (currentView === 'admin') {
    return (
      <div className="min-h-screen bg-[#090909]">
        <AdminDashboard />
        <Toast />
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${
      theme === 'dark' ? 'bg-[#090909] text-[#F5F5F5]' : 'bg-[#FAFAF7] text-[#111111]'
    }`}>
      {/* Announcement Bar */}
      <AnnouncementBar />

      {/* Sticky Navigation Bar */}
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

      {/* Editorial Footer */}
      <Footer />

      {/* Global Slide-overs, Drawers and Modals */}
      <CartDrawer />
      <WishlistDrawer />
      <SearchModal />
      <AccountModal />
      <SizeGuideModal />
      <QuickViewModal />
      <CheckoutModal />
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
