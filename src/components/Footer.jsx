import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Zap, 
  ArrowUpRight, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Send,
  Instagram,
  Twitter,
  Facebook,
  Youtube
} from 'lucide-react';

export const Footer = () => {
  const { theme, t, navigateTo, setSelectedCategory, showToast } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      showToast("Welcome to the Underground Club! Check your inbox for 15% off.", "success");
      setEmail('');
    }
  };

  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    navigateTo('shop');
  };

  return (
    <footer className={`border-t transition-colors ${
      theme === 'dark'
        ? 'bg-[#090909] border-[#222222] text-[#A1A1A1]'
        : 'bg-[#FAFAF7] border-[#E5E5DF] text-[#777777]'
    }`}>
      
      {/* BRAND PHILOSOPHY BANNER */}
      <div className="border-b border-zinc-800/80 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-lg bg-[#151515] border border-zinc-800 text-[#C6FF00]">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-white mb-1 uppercase tracking-wider">
                Pan-India Express Delivery
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                Dispatched within 24 hours. Free express shipping on all orders over ₹999.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-lg bg-[#151515] border border-zinc-800 text-[#C6FF00]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-white mb-1 uppercase tracking-wider">
                280+ GSM Combed French Terry
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                Uncompromising fabric weight, pre-shrunk compact yarn, zero sag collars.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-lg bg-[#151515] border border-zinc-800 text-[#C6FF00]">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-white mb-1 uppercase tracking-wider">
                7-Day Easy Street Exchanges
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                Hassle-free size or fit swaps with doorstep reverse courier pickup.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* MAIN FOOTER NAVIGATION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* BRAND COLUMN */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-md bg-[#151515] border border-[#C6FF00] flex items-center justify-center">
                <span className="font-display font-black text-lg text-[#C6FF00]">T&amp;T</span>
              </div>
              <div>
                <h3 className="font-display font-extrabold text-xl text-white tracking-tight uppercase">
                  TEE AND TREND
                </h3>
                <span className="text-[10px] font-mono text-[#C6FF00] tracking-widest font-black uppercase">
                  WEAR YOUR VIBE.
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              {t('brandBio')}
            </p>

            <div className="pt-2">
              <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider mb-2">
                Curated by Brand Founder:
              </div>
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#151515] border border-zinc-800 text-xs font-mono text-zinc-200">
                <span className="w-2 h-2 rounded-full bg-[#C6FF00]"></span>
                <span className="font-bold text-white">Raj Solanki</span>
                <span className="text-zinc-500">|</span>
                <span className="text-zinc-400">Creative Director</span>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex space-x-3 pt-3">
              <a href="#instagram" className="p-2 rounded bg-[#151515] hover:bg-[#C6FF00] hover:text-black text-zinc-400 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#twitter" className="p-2 rounded bg-[#151515] hover:bg-[#C6FF00] hover:text-black text-zinc-400 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#youtube" className="p-2 rounded bg-[#151515] hover:bg-[#C6FF00] hover:text-black text-zinc-400 transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-widest text-white mb-4">
              {t('quickLinks')}
            </h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <button onClick={() => navigateTo('home')} className="hover:text-[#C6FF00] transition-colors">
                  {t('home')}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('shop')} className="hover:text-[#C6FF00] transition-colors">
                  {t('shop')} All Drops
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('collections')} className="hover:text-[#C6FF00] transition-colors">
                  {t('collections')} Lookbook
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('new-arrivals')} className="hover:text-[#C6FF00] transition-colors">
                  {t('newArrivals')} 2026
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-[#C6FF00] transition-colors">
                  {t('about')} Raj Solanki
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('admin')} className="text-[#C6FF00] hover:underline transition-colors flex items-center space-x-1">
                  <span>Admin Control Portal</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>

          {/* CATEGORIES */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-widest text-white mb-4">
              {t('categoriesNav')}
            </h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <button onClick={() => handleCategoryClick('Oversized')} className="hover:text-[#C6FF00] transition-colors">
                  Oversized Silhouettes
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('Acid Wash')} className="hover:text-[#C6FF00] transition-colors">
                  Acid Wash &amp; Vintage
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('Graphic Back-Print')} className="hover:text-[#C6FF00] transition-colors">
                  Graphic Back-Prints
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('Boxy Cut')} className="hover:text-[#C6FF00] transition-colors">
                  Boxy Drop-Shoulder
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('Heavyweight Basics')} className="hover:text-[#C6FF00] transition-colors">
                  Heavyweight Basics
                </button>
              </li>
            </ul>
          </div>

          {/* NEWSLETTER */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-widest text-white mb-4">
              Underground Access
            </h4>
            <p className="text-xs text-zinc-400 mb-3 font-mono">
              Join 15,000+ members receiving secret drop alerts and VIP codes.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                placeholder={t('emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#151515] border border-zinc-800 px-3 py-2 text-xs font-mono rounded text-white focus:outline-none focus:border-[#C6FF00]"
              />
              <button
                type="submit"
                className="w-full py-2 bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase font-mono rounded flex items-center justify-center space-x-1.5 transition-colors"
              >
                <span>Subscribe</span>
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>

        </div>
      </div>

      {/* BOTTOM LEGAL & COPYRIGHT */}
      <div className="border-t border-zinc-800/80 bg-[#070707] py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-zinc-500 space-y-3 sm:space-y-0">
          <div>
            © 2026 TEE AND TREND. All Rights Reserved. Founded by <strong className="text-zinc-300">Raj Solanki</strong>.
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-zinc-400 font-bold">WEAR YOUR VIBE.</span>
            <span>•</span>
            <span>Made with 280 GSM Pride in India</span>
          </div>
        </div>
      </div>

    </footer>
  );
};
