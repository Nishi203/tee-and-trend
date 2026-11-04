import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Search, 
  Heart, 
  ShoppingCart, 
  User, 
  Globe, 
  Menu, 
  X, 
  ShieldCheck, 
  Sparkles, 
  ChevronDown, 
  LogOut, 
  MapPin, 
  Lock, 
  ExternalLink,
  Flame,
  Zap,
  Tag
} from 'lucide-react';

export const Navbar = () => {
  const { 
    currentView, 
    navigateTo, 
    cartCount, 
    cartTotal,
    wishlist, 
    language, 
    setLanguage, 
    t,
    setIsCartOpen,
    setIsWishlistOpen,
    customerUser,
    logoutCustomer,
    setIsGoogleLoginModalOpen,
    isAdminLoggedIn,
    adminLogout,
    setIsAdminLoginModalOpen,
    searchQuery,
    setSearchQuery,
    setSelectedCategory
  } = useStore();

  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery || '');
  const [searchCategory, setSearchCategory] = useState('all');

  const languages = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'hi', label: 'हिंदी (Hindi)', short: 'HI' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)', short: 'GU' },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(localSearch);
    if (searchCategory !== 'all') {
      setSelectedCategory(searchCategory);
    }
    navigateTo('shop');
  };

  const categoriesNav = [
    { label: 'All Streetwear', value: 'all', icon: Sparkles },
    { label: 'Oversized Tees', value: 'Oversized', icon: Flame },
    { label: 'Graphic Back-Prints', value: 'Graphic Back-Print', icon: Zap },
    { label: 'Acid Wash Vault', value: 'Acid Wash', icon: Tag },
    { label: 'Heavyweight 240+ GSM', value: 'Heavyweight Basics', icon: ShieldCheck },
    { label: 'Deals Under ₹999', value: 'under-999', icon: Tag },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm select-none">
      
      {/* 1. TOP SUB-HEADER BAR (Delivery Location, Lang, Admin Hub) */}
      <div className="bg-gray-50 border-b border-gray-200 text-gray-600 text-[11px] py-1 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Location Pincode Pill */}
          <div className="flex items-center space-x-1.5 text-gray-600">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <span>Deliver to: <strong className="text-gray-900 font-semibold">Ahmedabad 380054</strong> (24h Express Available)</span>
          </div>

          <div className="flex items-center space-x-5">
            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center space-x-1 hover:text-blue-600 transition-colors py-0.5"
              >
                <Globe className="w-3.5 h-3.5 text-gray-500" />
                <span className="font-semibold uppercase">{language}</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              {isLangDropdownOpen && (
                <div 
                  className="absolute right-0 mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-xl py-1 z-50 text-gray-800"
                  onMouseLeave={() => setIsLangDropdownOpen(false)}
                >
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code);
                        setIsLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-blue-50 ${
                        language === l.code ? 'font-bold text-blue-600 bg-blue-50/50' : 'text-gray-700'
                      }`}
                    >
                      <span>{l.label}</span>
                      <span className="text-[10px] text-gray-400 uppercase font-mono">{l.short}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Admin / Seller Portal Gate */}
            {isAdminLoggedIn ? (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => navigateTo('admin')}
                  className="flex items-center space-x-1 px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 hover:bg-amber-200 font-bold text-[10px] uppercase tracking-wider transition-colors"
                >
                  <ShieldCheck className="w-3 h-3 text-amber-700" />
                  <span>Admin: Raj Solanki</span>
                </button>
                <button
                  onClick={adminLogout}
                  className="text-gray-500 hover:text-red-600 text-[10px] font-medium transition-colors"
                  title="Logout Admin"
                >
                  [Logout]
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAdminLoginModalOpen(true)}
                className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors font-medium text-[11px]"
              >
                <Lock className="w-3 h-3 text-gray-400" />
                <span>Seller / Admin Login</span>
              </button>
            )}

          </div>
        </div>
      </div>

      {/* 2. MAIN MEGA-HEADER ROW (Logo, Large Search, Account, Wishlist, Cart) */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-3 sm:gap-6">
          
          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-gray-700 hover:text-blue-600 focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* BRAND LOGO - Commercial Flipkart / Amazon High-Trust Style */}
          <div className="flex items-center flex-shrink-0">
            <button
              onClick={() => navigateTo('home')}
              className="flex items-center space-x-2 text-left focus:outline-none group"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-sm tracking-tighter shadow-sm group-hover:bg-blue-700 transition-colors">
                T&amp;T
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-1">
                  <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-gray-900 group-hover:text-blue-600 transition-colors">
                    TEE AND TREND
                  </span>
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                </div>
                <div className="flex items-center space-x-1 text-[10px] text-gray-500 font-medium tracking-wide">
                  <span>WEAR YOUR VIBE</span>
                  <span className="text-blue-600 font-bold italic flex items-center">
                    ✦ Plus
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* LARGE CENTRAL SEARCH BAR (Flipkart / Amazon Style) */}
          <form 
            onSubmit={handleSearchSubmit} 
            className="hidden md:flex flex-1 max-w-2xl items-center relative"
          >
            <div className="w-full flex items-center bg-gray-100 hover:bg-gray-50 focus-within:bg-white border-2 border-transparent focus-within:border-blue-500 rounded-xl transition-all shadow-inner focus-within:shadow-md overflow-hidden">
              
              {/* Category Selector inside search */}
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="bg-transparent border-r border-gray-300 text-xs font-semibold text-gray-700 py-2.5 pl-3 pr-2 focus:outline-none cursor-pointer hidden lg:block"
              >
                <option value="all">All Categories</option>
                <option value="Oversized">Oversized</option>
                <option value="Graphic Back-Print">Back Prints</option>
                <option value="Acid Wash">Acid Wash</option>
                <option value="Heavyweight Basics">240+ GSM</option>
                <option value="under-999">Under ₹999</option>
              </select>

              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search for Oversized Tees, Acid Wash, 240 GSM, Back Graphics..."
                className="w-full bg-transparent px-4 py-2.5 text-xs sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
              />

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 flex items-center justify-center transition-colors"
                title="Search Products"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* RIGHT ACTION ICONS (Google Login / Account, Wishlist, Cart) */}
          <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
            
            {/* CUSTOMER GOOGLE ACCOUNT PILL */}
            {customerUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
                  className="flex items-center space-x-2 py-1.5 px-2.5 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50/40 transition-all text-left"
                >
                  <img
                    src={customerUser.avatar}
                    alt={customerUser.name}
                    className="w-7 h-7 rounded-full object-cover border border-blue-500"
                  />
                  <div className="hidden lg:flex flex-col text-left">
                    <span className="text-[10px] text-gray-400 font-medium leading-none">
                      Hello,
                    </span>
                    <span className="text-xs font-bold text-gray-900 leading-tight truncate max-w-[85px]">
                      {customerUser.name.split(' ')[0]}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden lg:block" />
                </button>

                {isAccountDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-2xl py-2 z-50 text-gray-800 animate-fadeIn"
                    onMouseLeave={() => setIsAccountDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-gray-100">
                      <div className="text-xs font-bold text-gray-900">{customerUser.name}</div>
                      <div className="text-[11px] text-gray-500 font-mono truncate">{customerUser.email}</div>
                      <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-green-50 text-green-700 text-[10px] font-semibold border border-green-200">
                        Google Verified Buyer
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        navigateTo('shop');
                        setIsAccountDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                    >
                      <User className="w-4 h-4 text-blue-600" />
                      <span>My Streetwear Orders</span>
                    </button>

                    <button
                      onClick={() => {
                        logoutCustomer();
                        setIsAccountDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center space-x-2 border-t border-gray-100 mt-1"
                    >
                      <LogOut className="w-4 h-4 text-red-600" />
                      <span>Sign Out (Google)</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsGoogleLoginModalOpen(true)}
                className="flex items-center space-x-2 py-1.5 px-3 rounded-xl border border-gray-300 hover:border-blue-500 bg-white hover:bg-gray-50 shadow-sm transition-all"
                title="Sign in with Google to place order"
              >
                {/* Google G logo */}
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
                <span className="text-xs font-bold text-gray-700 hidden sm:inline">
                  Google Sign In
                </span>
              </button>
            )}

            {/* WISHLIST BUTTON */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 rounded-xl text-gray-700 hover:text-red-500 hover:bg-gray-100 transition-colors"
              title="Wishlist"
            >
              <Heart className={`w-5 h-5 ${wishlist.length > 0 ? 'text-red-500 fill-red-500' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white font-bold text-[10px] flex items-center justify-center shadow">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* FLIPKART / AMAZON STYLE CART BUTTON */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center space-x-2 py-2 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow transition-all group"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              <div className="hidden sm:flex flex-col text-left leading-none">
                <span className="text-[10px] font-medium text-blue-100">Cart</span>
                <span className="text-xs font-bold">₹{cartTotal}</span>
              </div>
              {cartCount > 0 && (
                <span className="sm:hidden absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-gray-900 font-extrabold text-[11px] flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
              {cartCount > 0 && (
                <span className="hidden sm:flex w-5 h-5 rounded-full bg-amber-400 text-gray-900 font-extrabold text-[11px] items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

          </div>

        </div>

        {/* MOBILE SEARCH BAR */}
        <form onSubmit={handleSearchSubmit} className="mt-2.5 md:hidden">
          <div className="flex items-center bg-gray-100 rounded-xl px-3 py-2 border border-gray-200">
            <Search className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search oversized tees, graphics, acid wash..."
              className="w-full bg-transparent text-xs text-gray-900 focus:outline-none"
            />
            {localSearch && (
              <button
                type="submit"
                className="text-xs font-bold text-blue-600 ml-2"
              >
                Go
              </button>
            )}
          </div>
        </form>

      </div>

      {/* 3. FLIPKART / MYNTRA STYLE CATEGORY NAVIGATION STRIP */}
      <nav className="bg-white border-t border-gray-100 hidden md:block overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between space-x-1 py-1">
          {categoriesNav.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.value}
                onClick={() => {
                  setSelectedCategory(cat.value);
                  navigateTo('shop');
                }}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-700 hover:text-blue-600 hover:bg-blue-50/60 transition-colors whitespace-nowrap"
              >
                <Icon className="w-3.5 h-3.5 text-blue-500" />
                <span>{cat.label}</span>
              </button>
            );
          })}

          <div className="flex items-center space-x-4 pl-4 border-l border-gray-200 text-xs font-bold text-gray-600">
            <button 
              onClick={() => navigateTo('collections')}
              className="hover:text-blue-600 transition-colors"
            >
              Collections
            </button>
            <button 
              onClick={() => navigateTo('new-arrivals')}
              className="text-red-600 hover:text-red-700 transition-colors flex items-center space-x-1"
            >
              <span>New Drops</span>
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping"></span>
            </button>
            <button 
              onClick={() => navigateTo('about')}
              className="hover:text-blue-600 transition-colors"
            >
              About Raj Solanki
            </button>
          </div>
        </div>
      </nav>

      {/* 4. MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 px-4 py-4 space-y-3 animate-fadeIn">
          <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
            Shop Categories
          </div>
          <div className="grid grid-cols-2 gap-2">
            {categoriesNav.map((cat) => (
              <button
                key={cat.value}
                onClick={() => {
                  setSelectedCategory(cat.value);
                  navigateTo('shop');
                  setMobileMenuOpen(false);
                }}
                className="p-2.5 rounded-lg bg-gray-50 hover:bg-blue-50 text-left text-xs font-semibold text-gray-800"
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-gray-100 flex flex-col space-y-2">
            <button
              onClick={() => {
                navigateTo('collections');
                setMobileMenuOpen(false);
              }}
              className="text-left text-sm font-semibold text-gray-700 py-1"
            >
              Collections
            </button>
            <button
              onClick={() => {
                navigateTo('new-arrivals');
                setMobileMenuOpen(false);
              }}
              className="text-left text-sm font-semibold text-red-600 py-1"
            >
              New Drops 🔥
            </button>
            <button
              onClick={() => {
                navigateTo('about');
                setMobileMenuOpen(false);
              }}
              className="text-left text-sm font-semibold text-gray-700 py-1"
            >
              About Founder Raj Solanki
            </button>

            {/* Admin Switcher for Mobile */}
            <div className="pt-2 border-t border-gray-100">
              {isAdminLoggedIn ? (
                <button
                  onClick={() => {
                    navigateTo('admin');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2 px-3 rounded-lg bg-amber-500 text-white font-bold text-xs"
                >
                  Open Admin Dashboard
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsAdminLoginModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2 px-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs"
                >
                  🔐 Seller / Admin Login
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </header>
  );
};
