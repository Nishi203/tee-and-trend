import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  ArrowUpRight, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Send,
  Instagram,
  Twitter,
  Youtube
} from 'lucide-react';

export const Footer = () => {
  const { theme, t, navigateTo, setSelectedCategory, showToast } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      showToast("Access code unlocked! Check your inbox.", "success");
      setEmail('');
    }
  };

  return (
    <footer className="border-t border-white/10 bg-black text-[#A1A1A1] transition-colors">
      
      {/* BRAND ETHOS STRIP */}
      <div className="border-b border-white/10 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-xs font-mono">
          
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-white/5 border border-white/10 text-[#C6FF00]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bebas text-lg text-white tracking-wider uppercase">
                EXPRESS DISPATCH ACROSS INDIA
              </h4>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Dispatched in 24 hours via air courier. Free express shipping on orders over ₹999.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-white/5 border border-white/10 text-[#C6FF00]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bebas text-lg text-white tracking-wider uppercase">
                280+ GSM COMPACT COTTON
              </h4>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Double the weight of fast fashion tees. Pre-shrunk French Terry that retains its cut.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-white/5 border border-white/10 text-[#C6FF00]">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bebas text-lg text-white tracking-wider uppercase">
                7-DAY EFFORTLESS EXCHANGES
              </h4>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Need a size swap? Hassle-free doorstep pickup arranged within 24 hours.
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
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded bg-[#C6FF00] text-black font-display font-black text-sm flex items-center justify-center">
                T&amp;T
              </div>
              <div>
                <span className="font-bebas text-2xl tracking-wider text-white uppercase block leading-none">
                  TEE AND TREND
                </span>
                <span className="text-[9px] font-mono text-[#C6FF00] uppercase tracking-widest font-bold">
                  WEAR YOUR VIBE.
                </span>
              </div>
            </div>

            <p className="text-xs font-mono text-zinc-400 leading-relaxed max-w-sm">
              Independent luxury streetwear atelier engineered by Raj Solanki. We build heavyweight drop-shoulder silhouettes for those who treat style as pure self-expression.
            </p>

            <div className="pt-2">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">
                FOUNDER &amp; CREATIVE DIRECTOR:
              </span>
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/5 border border-white/10 text-xs font-mono text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF00]"></span>
                <span className="font-bold">Raj Solanki</span>
                <span className="text-zinc-600">//</span>
                <span className="text-zinc-400">Ahmedabad Atelier</span>
              </div>
            </div>

            <div className="flex space-x-2.5 pt-2">
              <a href="#instagram" className="p-2 border border-white/10 hover:border-[#C6FF00] hover:text-[#C6FF00] text-zinc-400 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#twitter" className="p-2 border border-white/10 hover:border-[#C6FF00] hover:text-[#C6FF00] text-zinc-400 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#youtube" className="p-2 border border-white/10 hover:border-[#C6FF00] hover:text-[#C6FF00] text-zinc-400 transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h4 className="font-bebas text-lg uppercase tracking-wider text-white mb-4">
              01 // DIRECTORY
            </h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <button onClick={() => navigateTo('home')} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Home Runway
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('shop')} className="hover:text-[#C6FF00] transition-colors uppercase">
                  All Drops Archive
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('collections')} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Lookbook Capsules
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('new-arrivals')} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Drop 04 New Releases
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Atelier Story // Raj Solanki
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('admin')} className="text-[#C6FF00] hover:underline transition-colors flex items-center space-x-1 uppercase font-bold">
                  <span>Admin Terminal</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>

          {/* SILHOUETTES */}
          <div>
            <h4 className="font-bebas text-lg uppercase tracking-wider text-white mb-4">
              02 // SILHOUETTES
            </h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <button onClick={() => { setSelectedCategory('Oversized'); navigateTo('shop'); }} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Oversized Cuts
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('Acid Wash'); navigateTo('shop'); }} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Acid Wash Patinas
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('Graphic Back-Print'); navigateTo('shop'); }} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Graphic Back-Prints
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('Boxy Cut'); navigateTo('shop'); }} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Boxy Drop-Shoulders
                </button>
              </li>
              <li>
                <button onClick={() => { setSelectedCategory('Heavyweight Basics'); navigateTo('shop'); }} className="hover:text-[#C6FF00] transition-colors uppercase">
                  Heavyweight Basics
                </button>
              </li>
            </ul>
          </div>

          {/* NEWSLETTER */}
          <div>
            <h4 className="font-bebas text-lg uppercase tracking-wider text-white mb-4">
              03 // UNDERGROUND
            </h4>
            <p className="text-xs text-zinc-400 mb-3 font-mono">
              Join 15,000+ streetwear members receiving secret drop alerts and early access.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                placeholder="YOUR EMAIL..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black border border-white/20 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#C6FF00]"
              />
              <button
                type="submit"
                className="w-full py-2 bg-[#C6FF00] hover:bg-white text-black font-mono font-bold text-xs uppercase tracking-wider transition-colors"
              >
                SUBSCRIBE
              </button>
            </form>
          </div>

        </div>
      </div>

      {/* MONUMENTAL RUNWAY LOGO WATERMARK FOOTER */}
      <div className="border-t border-white/10 py-6 overflow-hidden select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-zinc-500 space-y-3 sm:space-y-0">
          <div>
            © 2026 TEE AND TREND. All Rights Reserved. Curated by <strong className="text-white">Raj Solanki</strong>.
          </div>
          <div className="flex items-center space-x-3 text-zinc-400 font-bold uppercase text-[11px]">
            <span>WEAR YOUR VIBE.</span>
            <span>//</span>
            <span>100% COMBED COTTON ATELIER</span>
          </div>
        </div>
      </div>

    </footer>
  );
};
