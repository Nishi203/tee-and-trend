import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Search, 
  Heart, 
  ShoppingBag, 
  User, 
  Sun, 
  Moon, 
  Globe, 
  Menu, 
  X, 
  LayoutDashboard,
  ArrowRight,
  Flame
} from 'lucide-react';

export const Navbar = () => {
  const { 
    currentView, 
    navigateTo, 
    cartCount, 
    wishlist, 
    theme, 
    toggleTheme, 
    language, 
    setLanguage, 
    t,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
    setIsAccountOpen
  } = useStore();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { key: 'home', label: t('home'), view: 'home' },
    { key: 'shop', label: t('shop'), view: 'shop' },
    { key: 'collections', label: t('collections'), view: 'collections' },
    { key: 'newArrivals', label: t('newArrivals'), view: 'new-arrivals', badge: 'NEW' },
    { key: 'about', label: t('about'), view: 'about' },
  ];

  const languages = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'hi', label: 'हिंदी (Hindi)', short: 'HI' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)', short: 'GU' },
  ];

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${
      isScrolled 
        ? theme === 'dark'
          ? 'bg-[#090909]/95 backdrop-blur-md border-b border-[#222222] shadow-xl shadow-black/40 py-3.5'
          : 'bg-[#FAFAF7]/95 backdrop-blur-md border-b border-[#E5E5DF] shadow-md shadow-zinc-200/50 py-3.5'
        : theme === 'dark'
          ? 'bg-[#090909] border-b border-[#1A1A1A] py-5'
          : 'bg-[#FAFAF7] border-b border-[#EEEEEE] py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Mobile Menu Button & Search icon */}
          <div className="flex items-center space-x-2 lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' ? 'hover:bg-[#1D1D1D] text-[#F5F5F5]' : 'hover:bg-zinc-200 text-[#111111]'
              }`}
              aria-label="Open Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <button
              onClick={() => setIsSearchOpen(true)}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' ? 'hover:bg-[#1D1D1D] text-[#F5F5F5]' : 'hover:bg-zinc-200 text-[#111111]'
              }`}
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* BRAND LOGO */}
          <div className="flex items-center">
            <button 
              onClick={() => navigateTo('home')} 
              className="group text-left focus:outline-none flex items-center space-x-3"
            >
              <div className="w-9 h-9 rounded-md bg-[#151515] border border-[#2D2D2D] group-hover:border-[#C6FF00] flex items-center justify-center transition-all duration-300">
                <span className="font-display font-black text-base text-[#C6FF00] tracking-tighter">
                  T&amp;T
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-1.5">
                  <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-white dark:text-white uppercase leading-none">
                    TEE AND TREND
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF00] animate-pulse"></span>
                </div>
                <span className="text-[9px] font-mono tracking-widest text-[#A1A1A1] dark:text-[#A1A1A1] uppercase font-semibold">
                  WEAR YOUR VIBE.
                </span>
              </div>
            </button>
          </div>

          {/* DESKTOP MAIN NAVIGATION LINKS */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => {
              const isActive = currentView === link.view;
              return (
                <button
                  key={link.key}
                  onClick={() => navigateTo(link.view)}
                  className={`relative text-xs uppercase tracking-widest font-bold transition-all py-1 flex items-center space-x-1.5 ${
                    isActive
                      ? 'text-[#C6FF00]'
                      : theme === 'dark'
                        ? 'text-[#F5F5F5] hover:text-[#C6FF00]'
                        : 'text-[#111111] hover:text-[#090909]'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 text-[9px] font-mono font-black bg-[#C6FF00] text-black rounded-sm leading-none">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C6FF00] rounded-full"></span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* RIGHT ACTION CONTROLS */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Search (Desktop) */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className={`hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs transition-colors border ${
                theme === 'dark'
                  ? 'bg-[#151515] border-[#262626] text-[#A1A1A1] hover:text-[#F5F5F5] hover:border-[#C6FF00]'
                  : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:text-black hover:border-black'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="font-mono text-[11px]">{t('search')}...</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[9px] font-mono bg-black/20 rounded">⌘K</kbd>
            </button>

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'hover:bg-[#1D1D1D] text-[#F5F5F5] border border-transparent hover:border-[#2D2D2D]'
                    : 'hover:bg-zinc-200 text-[#111111]'
                }`}
                title="Select Language"
              >
                <Globe className="w-3.5 h-3.5 text-[#C6FF00]" />
                <span className="uppercase text-[11px]">{language}</span>
              </button>

              {isLangDropdownOpen && (
                <div 
                  className={`absolute right-0 mt-2 w-44 rounded-lg shadow-2xl py-2 z-50 border ${
                    theme === 'dark'
                      ? 'bg-[#151515] border-[#2A2A2A] text-white'
                      : 'bg-white border-zinc-200 text-zinc-900 shadow-xl'
                  }`}
                  onMouseLeave={() => setIsLangDropdownOpen(false)}
                >
                  <div className="px-3 py-1 text-[10px] font-mono text-[#A1A1A1] uppercase tracking-wider">
                    Select Language
                  </div>
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code);
                        setIsLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                        language === l.code
                          ? 'bg-[#C6FF00] text-black font-bold'
                          : theme === 'dark'
                            ? 'hover:bg-[#1D1D1D] text-zinc-300'
                            : 'hover:bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      <span>{l.label}</span>
                      <span className="text-[10px] font-mono uppercase">{l.short}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-md transition-colors ${
                theme === 'dark'
                  ? 'hover:bg-[#1D1D1D] text-[#C6FF00]'
                  : 'hover:bg-zinc-200 text-[#111111]'
              }`}
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className={`relative p-2 rounded-md transition-colors ${
                theme === 'dark'
                  ? 'hover:bg-[#1D1D1D] text-[#F5F5F5]'
                  : 'hover:bg-zinc-200 text-[#111111]'
              }`}
              title="Saved Grails (Wishlist)"
              aria-label="Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlist.length > 0 ? 'text-[#C6FF00] fill-[#C6FF00]/20' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C6FF00] text-black font-mono font-bold text-[10px] flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-md bg-[#1D1D1D] hover:bg-[#252525] border border-[#2F2F2F] hover:border-[#C6FF00] transition-all text-white flex items-center space-x-1.5"
              aria-label="Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#C6FF00]" />
              <span className="font-mono text-xs font-bold text-[#C6FF00]">
                {cartCount}
              </span>
            </button>

            {/* Account Button */}
            <button
              onClick={() => setIsAccountOpen(true)}
              className={`p-2 rounded-md transition-colors hidden sm:flex ${
                theme === 'dark'
                  ? 'hover:bg-[#1D1D1D] text-[#F5F5F5]'
                  : 'hover:bg-zinc-200 text-[#111111]'
              }`}
              title="Account & Orders"
              aria-label="Account"
            >
              <User className="w-4 h-4" />
            </button>

            {/* Admin Switcher Button */}
            <button
              onClick={() => navigateTo('admin')}
              className={`hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono font-bold tracking-wider transition-all ${
                currentView === 'admin'
                  ? 'bg-[#C6FF00] text-black shadow-lg shadow-[#C6FF00]/20'
                  : 'bg-[#151515] border border-[#2D2D2D] hover:border-[#C6FF00] text-[#A1A1A1] hover:text-white'
              }`}
              title="Open Admin Dashboard"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#C6FF00]" />
              <span>ADMIN</span>
            </button>

          </div>
        </div>
      </div>

      {/* MOBILE DRAWER NAVIGATION */}
      {mobileMenuOpen && (
        <div className={`lg:hidden border-b transition-all ${
          theme === 'dark'
            ? 'bg-[#0E0E0E] border-[#222222]'
            : 'bg-white border-zinc-200'
        }`}>
          <div className="px-5 pt-4 pb-6 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <span className="text-[10px] font-mono tracking-widest text-[#A1A1A1] uppercase font-bold">
                STREET MENU
              </span>
              <button
                onClick={() => {
                  navigateTo('admin');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center space-x-1.5 px-2.5 py-1 text-xs font-mono font-bold rounded bg-[#1D1D1D] text-[#C6FF00] border border-[#333]"
              >
                <LayoutDashboard className="w-3 h-3" />
                <span>ADMIN PANEL</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.key}
                  onClick={() => {
                    navigateTo(link.view);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between py-2.5 px-3 rounded-md text-sm font-bold uppercase tracking-wider transition-colors ${
                    currentView === link.view
                      ? 'bg-[#C6FF00] text-black'
                      : theme === 'dark'
                        ? 'text-zinc-200 hover:bg-[#1A1A1A]'
                        : 'text-zinc-800 hover:bg-zinc-100'
                  }`}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 opacity-70" />
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
              <button
                onClick={() => {
                  setIsAccountOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center space-x-2 text-xs font-semibold uppercase text-zinc-300"
              >
                <User className="w-4 h-4 text-[#C6FF00]" />
                <span>{t('account')} / Track Order</span>
              </button>
              <div className="text-[11px] font-mono text-zinc-500">
                RAJ SOLANKI ATELIER
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
