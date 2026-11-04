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
  Terminal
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
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { key: 'home', label: t('home'), view: 'home' },
    { key: 'shop', label: t('shop'), view: 'shop' },
    { key: 'collections', label: t('collections'), view: 'collections' },
    { key: 'newArrivals', label: t('newArrivals'), view: 'new-arrivals', badge: '04' },
    { key: 'about', label: t('about'), view: 'about' },
  ];

  const languages = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'hi', label: 'हिंदी (Hindi)', short: 'HI' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)', short: 'GU' },
  ];

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${
      theme === 'dark' ? 'glass-nav-dark' : 'glass-nav-light'
    } ${isScrolled ? 'py-3' : 'py-4 sm:py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* MOBILE TOGGLE */}
          <div className="flex items-center space-x-2 lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white hover:text-[#C6FF00] transition-colors"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-zinc-400 hover:text-white"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

          {/* BRAND LOGO - MONUMENTAL STREETWEAR MARK */}
          <div className="flex items-center">
            <button 
              onClick={() => navigateTo('home')} 
              className="group text-left focus:outline-none flex items-center space-x-2.5"
            >
              <div className="w-8 h-8 rounded bg-white text-black flex items-center justify-center font-display font-black text-sm tracking-tighter group-hover:bg-[#C6FF00] transition-colors">
                T&amp;T
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-1.5 leading-none">
                  <span className="font-bebas text-2xl sm:text-3xl tracking-wider text-white">
                    TEE AND TREND
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF00]"></span>
                </div>
                <span className="text-[9px] font-mono tracking-widest text-[#A1A1A1] uppercase font-bold">
                  RAJ SOLANKI ATELIER
                </span>
              </div>
            </button>
          </div>

          {/* DESKTOP NAV LINKS */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => {
              const isActive = currentView === link.view;
              return (
                <button
                  key={link.key}
                  onClick={() => navigateTo(link.view)}
                  className={`relative text-[11px] font-mono uppercase tracking-[0.2em] font-bold transition-all py-1 flex items-center space-x-1.5 ${
                    isActive
                      ? 'text-[#C6FF00]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="px-1 py-0.2 text-[9px] font-mono font-black bg-[#C6FF00] text-black rounded-sm">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#C6FF00]"></span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* RIGHT ACTION PILLS */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Quick Search Pill */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#C6FF00] text-zinc-400 hover:text-white text-xs font-mono transition-all"
            >
              <Search className="w-3.5 h-3.5 text-[#C6FF00]" />
              <span className="text-[11px]">SEARCH</span>
              <kbd className="text-[9px] font-mono px-1.5 py-0.5 bg-black/40 rounded text-zinc-500">⌘K</kbd>
            </button>

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center space-x-1 px-2.5 py-1.5 rounded text-xs font-mono font-bold text-zinc-400 hover:text-white border border-transparent hover:border-white/10 transition-colors"
                title="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-[#C6FF00]" />
                <span className="uppercase text-[11px]">{language}</span>
              </button>

              {isLangDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-44 rounded-lg bg-[#141414] border border-white/10 shadow-2xl py-2 z-50 text-white"
                  onMouseLeave={() => setIsLangDropdownOpen(false)}
                >
                  <div className="px-3 py-1 text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                    Language Selection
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
                          ? 'bg-[#C6FF00] text-black font-extrabold'
                          : 'hover:bg-white/5 text-zinc-300'
                      }`}
                    >
                      <span>{l.label}</span>
                      <span className="text-[10px] font-mono uppercase">{l.short}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark / Light Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded text-zinc-400 hover:text-[#C6FF00] transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 rounded text-zinc-400 hover:text-white transition-colors"
              title="Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlist.length > 0 ? 'text-[#C6FF00] fill-[#C6FF00]' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute 0 top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#C6FF00] text-black font-mono font-black text-[9px] flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white text-black hover:bg-[#C6FF00] transition-all font-mono font-black text-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 fill-black" />
              <span>{cartCount}</span>
            </button>

            {/* Account Modal */}
            <button
              onClick={() => setIsAccountOpen(true)}
              className="p-2 rounded text-zinc-400 hover:text-white hidden sm:flex transition-colors"
              title="Account"
            >
              <User className="w-4 h-4" />
            </button>

            {/* Admin Switcher */}
            <button
              onClick={() => navigateTo('admin')}
              className={`hidden md:flex items-center space-x-1 px-2.5 py-1 rounded text-[10px] font-mono font-bold tracking-widest uppercase transition-all ${
                currentView === 'admin'
                  ? 'bg-[#C6FF00] text-black'
                  : 'bg-white/5 border border-white/10 hover:border-[#C6FF00] text-zinc-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3 h-3 text-[#C6FF00]" />
              <span>OS</span>
            </button>

          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#090909] border-b border-white/10 px-5 pt-4 pb-6 space-y-4">
          <div className="grid grid-cols-1 gap-1">
            {navLinks.map((link) => (
              <button
                key={link.key}
                onClick={() => {
                  navigateTo(link.view);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between py-3 px-2 text-sm font-mono uppercase tracking-widest font-bold ${
                  currentView === link.view ? 'text-[#C6FF00]' : 'text-zinc-300'
                }`}
              >
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 text-zinc-600" />
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-zinc-400">
            <button
              onClick={() => {
                navigateTo('admin');
                setMobileMenuOpen(false);
              }}
              className="text-[#C6FF00] font-bold"
            >
              [ ADMIN CONTROL TERMINAL ]
            </button>
            <span>RAJ SOLANKI</span>
          </div>
        </div>
      )}
    </header>
  );
};
