import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Search, 
  Heart, 
  ShoppingBag, 
  User, 
  Menu, 
  X, 
  Lock,
  Sparkles
} from 'lucide-react';

export const Navbar = () => {
  const { 
    currentView, 
    navigateTo, 
    cartCount, 
    cartTotal,
    wishlist, 
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
    customerUser,
    logoutCustomer,
    setIsGoogleLoginModalOpen,
    setIsAccountOpen,
    isAdminLoggedIn,
    setIsAdminLoginModalOpen,
    selectedCategory,
    setSelectedCategory,
    openCustomiseModal
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Shop All', value: 'all', type: 'category' },
    { label: 'Oversized', value: 'Oversized Tees', type: 'category' },
    { label: 'Hoodies', value: 'Hoodies', type: 'category' },
    { label: 'Polos', value: 'Polo T-Shirts', type: 'category' },
    { label: 'Sweats', value: 'Sweatshirts', type: 'category' },
    { label: 'New', view: 'new-arrivals', type: 'view' },
    { label: 'Lookbook', view: 'collections', type: 'view' },
    { label: 'Customise', type: 'customise' },
  ];

  const handleLinkClick = (item) => {
    if (item.type === 'customise') {
      openCustomiseModal(null);
      setMobileMenuOpen(false);
      return;
    }
    if (item.type === 'category') {
      setSelectedCategory(item.value);
      navigateTo('shop');
    } else {
      navigateTo(item.view);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b transition-all duration-200 select-none ${
      isScrolled ? 'border-zinc-200 shadow-sm' : 'border-zinc-200/80'
    }`}>
      
      {/* MAIN NAVBAR CONTAINER */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* LEFT: Mobile/Tablet Hamburger & Brand Logo */}
          <div className="flex items-center space-x-2.5 flex-shrink-0">
            {/* Hamburger Menu (visible below xl so desktop links never collide) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl text-zinc-700 hover:text-black hover:bg-zinc-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Brand Logo Wordmark — Strict Single Line Lockup */}
            <button 
              onClick={() => navigateTo('home')} 
              className="flex items-center text-left group focus:outline-none flex-shrink-0 py-1 pr-2"
            >
              <div className="flex flex-col">
                <span className="font-black text-base sm:text-lg tracking-tight text-zinc-950 group-hover:text-zinc-700 transition-colors uppercase font-display leading-tight whitespace-nowrap">
                  TEE &amp; TREND
                </span>
                <span className="text-[8px] sm:text-[9px] tracking-[0.2em] text-zinc-500 uppercase font-bold font-mono leading-none whitespace-nowrap">
                  WEAR YOUR VIBE.
                </span>
              </div>
            </button>
          </div>

          {/* CENTER: Desktop Navigation Links (Clean Non-Overlapping Fit) */}
          <nav className="hidden xl:flex items-center justify-center gap-0.5 2xl:gap-1.5 min-w-0 px-2">
            {navLinks.map((item) => {
              const isActive = item.type === 'category'
                ? currentView === 'shop' && selectedCategory === item.value
                : currentView === item.view;

              return (
                <button
                  key={item.label}
                  onClick={() => handleLinkClick(item)}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-normal whitespace-nowrap flex-shrink-0 transition-all flex items-center space-x-1 ${
                    item.type === 'customise'
                      ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 ml-1'
                      : isActive 
                        ? 'text-zinc-950 bg-zinc-100 font-extrabold shadow-2xs' 
                        : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50'
                  }`}
                >
                  {item.type === 'customise' && <Sparkles className="w-3 h-3 text-emerald-600" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* RIGHT: Action Tools (Strict Flex Alignment) */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0">
            
            {/* Quick Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2 rounded-xl text-zinc-600 hover:text-black hover:bg-zinc-100 transition-colors flex items-center space-x-1.5"
              title="Search Catalog (Ctrl+K)"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="p-2 rounded-xl text-zinc-600 hover:text-black hover:bg-zinc-100 transition-colors relative"
              title="Saved Items"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center font-mono">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white transition-all flex items-center space-x-2 shadow-xs group"
              aria-label="Shopping Bag"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-emerald-400 text-zinc-950 text-[9px] font-black flex items-center justify-center font-mono">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold font-mono tracking-tight hidden sm:inline">
                ₹{cartTotal.toLocaleString('en-IN')}
              </span>
            </button>

            {/* Customer Google Login / Profile */}
            {customerUser ? (
              <button
                onClick={() => setIsAccountOpen(true)}
                className="flex items-center space-x-1.5 p-1 sm:px-2.5 sm:py-1 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-zinc-50 hover:bg-zinc-100 transition-all"
                title={`Logged in as ${customerUser.name}`}
              >
                {customerUser.avatar ? (
                  <img
                    src={customerUser.avatar}
                    alt={customerUser.name}
                    className="w-6 h-6 rounded-full object-cover border border-zinc-200"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-zinc-900 text-white font-bold text-[10px] flex items-center justify-center font-mono">
                    {customerUser.name.charAt(0)}
                  </div>
                )}
                <span className="hidden xl:inline text-xs font-bold text-zinc-800 truncate max-w-[80px]">
                  {customerUser.name.split(' ')[0]}
                </span>
              </button>
            ) : (
              <button
                onClick={() => setIsGoogleLoginModalOpen(true)}
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 hover:border-zinc-900 text-zinc-700 hover:text-black transition-colors text-xs font-bold tracking-wide uppercase"
                title="Customer Sign In with Google"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Quick Admin Console Switcher for Owner Raj Solanki */}
            {isAdminLoggedIn || (typeof window !== 'undefined' && localStorage.getItem('tt_admin_authenticated') === 'true') ? (
              <button
                onClick={() => navigateTo('admin', null, true)}
                className="hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold tracking-wider shadow-xs transition-all"
                title="Open Admin Console"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Console</span>
              </button>
            ) : (
              <button
                onClick={() => setIsAdminLoginModalOpen(true)}
                className="hidden sm:flex items-center space-x-1 px-2 py-1.5 rounded-xl text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors text-xs font-mono font-semibold"
                title="Store Owner Portal (Raj Solanki)"
              >
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                <span className="hidden xl:inline text-[11px] font-bold">Owner</span>
              </button>
            )}

          </div>

        </div>
      </div>

      {/* MOBILE / TABLET SLIDE-OUT MENU */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-zinc-200 bg-white px-4 pt-3 pb-6 space-y-4 animate-fadeIn">
          
          <div className="space-y-1">
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400 px-2 mb-1">
              Streetwear Categories
            </div>
            {navLinks.filter(l => l.type === 'category').map((item) => (
              <button
                key={item.value}
                onClick={() => handleLinkClick(item)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wide text-left transition-colors ${
                  selectedCategory === item.value && currentView === 'shop'
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-800 hover:bg-zinc-100'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-zinc-200 space-y-1">
            <button
              onClick={() => {
                navigateTo('new-arrivals');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-bold uppercase tracking-wide text-zinc-800 hover:bg-zinc-100 rounded-xl flex items-center justify-between"
            >
              <span>New Drops</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">LIVE</span>
            </button>
            <button
              onClick={() => {
                navigateTo('collections');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-bold uppercase tracking-wide text-zinc-800 hover:bg-zinc-100 rounded-xl"
            >
              Editorial Lookbook
            </button>
            <button
              onClick={() => {
                openCustomiseModal(null);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-bold uppercase tracking-wide text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center justify-between"
            >
              <span className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Customise Garment</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-600 text-white font-bold">WHATSAPP</span>
            </button>
            <button
              onClick={() => {
                navigateTo('about');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-bold uppercase tracking-wide text-zinc-800 hover:bg-zinc-100 rounded-xl"
            >
              About Founder (Raj Solanki)
            </button>
          </div>

          {/* User Sign In and Admin Portal */}
          <div className="pt-3 border-t border-zinc-200 flex flex-col gap-2">
            {!customerUser ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsGoogleLoginModalOpen(true);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2"
              >
                <User className="w-4 h-4" />
                <span>Customer Google Sign-In</span>
              </button>
            ) : (
              <div className="flex items-center justify-between p-2.5 bg-zinc-50 rounded-xl border border-zinc-200">
                <div className="flex items-center space-x-2 text-xs">
                  <img src={customerUser.avatar} alt={customerUser.name} className="w-7 h-7 rounded-full" />
                  <div>
                    <div className="font-bold text-zinc-900">{customerUser.name}</div>
                    <div className="text-[10px] text-zinc-500 font-mono truncate">{customerUser.email}</div>
                  </div>
                </div>
                <button
                  onClick={logoutCustomer}
                  className="text-xs text-red-600 font-bold hover:underline"
                >
                  Exit
                </button>
              </div>
            )}
            {/* Store Owner Portal Mobile Access */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                const isAuthed = isAdminLoggedIn || (typeof window !== 'undefined' && localStorage.getItem('tt_admin_authenticated') === 'true');
                if (isAuthed) {
                  navigateTo('admin', null, true);
                } else {
                  setIsAdminLoginModalOpen(true);
                }
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-black text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 border border-zinc-800"
            >
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAdminLoggedIn ? 'Enter Admin Console' : 'Store Owner Portal'}</span>
            </button>
          </div>

        </div>
      )}

    </header>
  );
};
