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
import { CustomiseModal } from './components/CustomiseModal';
import { Toast } from './components/Toast';
import { ShieldCheck, Lock } from 'lucide-react';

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

  // If in admin view, verify admin is authenticated (rajsolanki3813@gmail.com / Raj@23726)
  const isAuthed = isAdminLoggedIn || (typeof window !== 'undefined' && localStorage.getItem('tt_admin_authenticated') === 'true');

  if (currentView === 'admin') {
    if (!isAuthed) {
      return (
        <div className="min-h-screen bg-[#0E1117] flex items-center justify-center p-4 text-white font-mono">
          <div className="text-center space-y-4 max-w-sm p-8 bg-[#12141A] border border-zinc-800 rounded-3xl shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold uppercase tracking-tight text-white">Store Owner Access</h2>
              <p className="text-xs text-zinc-400 mt-1">Please sign in with Raj Solanki&apos;s owner credentials to enter the console.</p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => setIsAdminLoginModalOpen(true)}
                className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold rounded-xl uppercase tracking-wider transition-all shadow-md"
              >
                Sign In to Console
              </button>
              <button
                onClick={() => navigateTo('home')}
                className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 text-xs font-bold rounded-xl uppercase tracking-wider transition-all"
              >
                Return to Storefront
              </button>
            </div>
          </div>
          <AdminLoginModal />
          <Toast />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-[#0E1117] text-white">
        <AdminDashboard />
        <Toast />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900 antialiased selection:bg-zinc-900 selection:text-white">
      {/* Top Announcement Bar */}
      <AnnouncementBar />

      {/* Luxury Minimalist Streetwear Navigation Bar */}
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
      <CustomiseModal />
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
