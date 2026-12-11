import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  CreditCard,
  Mail,
  Phone,
  MapPin,
  Lock,
  Instagram,
  Send,
  ArrowRight
} from 'lucide-react';

export const Footer = () => {
  const { 
    navigateTo, 
    setSelectedCategory, 
    isAdminLoggedIn,
    setIsAdminLoginModalOpen, 
    showToast 
  } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      showToast('Welcome! VIP coupon code VIBE15 is on its way to your inbox.', 'success');
      setNewsletterEmail('');
    }
  };

  return (
    <footer className="bg-zinc-950 text-zinc-400 text-xs border-t border-zinc-800 select-none">
      
      {/* 1. TOP ASSURANCE PILLARS STRIP */}
      <div className="border-b border-zinc-800/60 py-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-5">
          
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Express Delivery Rates</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">₹40 inside Morbi • ₹60 outside Morbi (Pan-India)</div>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">100% Prepaid Safe</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Dynamic UPI QR &amp; Razorpay Checkout</div>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center flex-shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">7-Day Easy Replacement</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Size exchange, no questions asked</div>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">100% Original Brand</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Curated by Raj Solanki • Ahmedabad</div>
            </div>
          </div>

        </div>
      </div>

      {/* 2. MAIN FOOTER COLUMNS */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2 space-y-4">
            <div>
              <h2 className="text-white font-black text-xl uppercase tracking-tight font-display">
                TEE AND TREND
              </h2>
              <p className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest">WEAR YOUR VIBE.</p>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-xs">
              Original 240+ GSM heavyweight streetwear designed and produced by <strong className="text-zinc-300">Raj Solanki</strong> from Ahmedabad, India. We build garments that rival international streetwear giants.
            </p>

            {/* Newsletter */}
            <div>
              <p className="text-xs font-bold text-zinc-300 mb-2">Get 15% off — Join the Drop Club</p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 placeholder-zinc-600 text-xs font-mono focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                  title="Subscribe for Drop Alerts"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Social Links */}
            <div className="flex items-center space-x-3 pt-1">
              <a 
                href="https://instagram.com/teeandtrend" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-pink-500 text-zinc-500 hover:text-pink-500 flex items-center justify-center transition-all"
                title="Follow TEE AND TREND on Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://wa.me/919601570814?text=Hi,%20I%20have%20a%20query%20about%20TEE%20AND%20TREND"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500 text-zinc-500 hover:text-emerald-400 flex items-center justify-center transition-all"
                title="WhatsApp Support (+91 96015 70814)"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Catalog */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs font-mono">Catalog</h4>
            <ul className="space-y-2">
              {[
                { label: 'All Drops', cat: 'all' },
                { label: 'Oversized Tees', cat: 'Oversized Tees' },
                { label: 'Polo T-Shirts', cat: 'Polo T-Shirts' },
                { label: 'Sweatshirts', cat: 'Sweatshirts' },
                { label: 'Heavy Hoodies', cat: 'Hoodies' },
                { label: 'Under ₹999', cat: 'under-999' }
              ].map((item) => (
                <li key={item.cat}>
                  <button
                    onClick={() => {
                      setSelectedCategory(item.cat);
                      navigateTo('shop');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs font-mono">Company</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Atelier Story
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Contact Raj Solanki
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('collections')} className="hover:text-white transition-colors">
                  Lookbook
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Sizing Guide
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Shipping &amp; Returns
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs font-mono">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2">
                <MapPin className="w-3.5 h-3.5 text-zinc-600 mt-0.5 flex-shrink-0" />
                <span className="text-zinc-500 leading-snug">Ahmedabad, Gujarat — 380054, India</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0" />
                <a href="mailto:rajsolanki3813@gmail.com" className="hover:text-emerald-400 transition-colors font-mono break-all">
                  rajsolanki3813@gmail.com
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0" />
                <a href="https://wa.me/919601570814" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors font-mono">
                  +91 96015 70814
                </a>
              </li>
            </ul>

            {/* Admin Portal Button */}
            <button
              onClick={() => {
                const isAuthed = isAdminLoggedIn || (typeof window !== 'undefined' && localStorage.getItem('tt_admin_authenticated') === 'true');
                if (isAuthed) {
                  navigateTo('admin', null, true);
                } else {
                  setIsAdminLoginModalOpen(true);
                }
              }}
              className="mt-3 flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-colors text-[10px] font-mono font-bold text-zinc-300 hover:text-white uppercase tracking-wider"
              title="Restricted store management (Owner Raj Solanki)"
            >
              <Lock className="w-3 h-3 text-emerald-500" />
              <span>{isAdminLoggedIn ? 'Enter Admin Console' : 'Store Owner Portal'}</span>
            </button>
          </div>

        </div>
      </div>

      {/* 3. COPYRIGHT BAR */}
      <div className="border-t border-zinc-800/60 py-5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-zinc-600">
          <span>
            © 2026 TEE AND TREND — Raj Solanki. All Rights Reserved. Ahmedabad, India.
          </span>
          <div className="flex items-center space-x-4">
            <span>240+ GSM Pure Cotton</span>
            <span>•</span>
            <span>UPI Verified Payments</span>
            <span>•</span>
            <span>Made in India 🇮🇳</span>
          </div>
        </div>
      </div>

    </footer>
  );
};
