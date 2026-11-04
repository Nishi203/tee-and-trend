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
  Twitter,
  Youtube,
  Send
} from 'lucide-react';

export const Footer = () => {
  const { navigateTo, setSelectedCategory, setIsAdminLoginModalOpen, showToast } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      showToast('Thank you! VIP coupon code VIBE15 sent to your email.', 'success');
      setNewsletterEmail('');
    }
  };

  return (
    <footer className="bg-[#131921] text-gray-300 text-xs border-t border-gray-800 select-none">
      
      {/* 1. TOP ASSURANCE PILLARS STRIP */}
      <div className="border-b border-gray-800 py-6 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Express Delivery</div>
              <div className="text-[11px] text-gray-400">Free above ₹999 across India</div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-green-600/20 text-green-400 flex items-center justify-center flex-shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">100% Prepaid Safe</div>
              <div className="text-[11px] text-gray-400">Dynamic UPI QR &amp; Razorpay</div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">7-Day Replacement</div>
              <div className="text-[11px] text-gray-400">Hassle-free size exchange</div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">100% Original Brand</div>
              <div className="text-[11px] text-gray-400">Founder: Raj Solanki</div>
            </div>
          </div>

        </div>
      </div>

      {/* 2. MAIN COMMERCIAL E-COMMERCE FOOTER COLUMNS */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          
          {/* Column 1: About */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs">
              ABOUT
            </h4>
            <ul className="space-y-2 text-gray-400 text-xs">
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Contact Us
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  About Raj Solanki
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('collections')} className="hover:text-white transition-colors">
                  Brand Stories
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('new-arrivals')} className="hover:text-white transition-colors">
                  Streetwear Drops
                </button>
              </li>
              <li>
                <button onClick={() => setIsAdminLoginModalOpen(true)} className="hover:text-blue-400 text-blue-300 font-semibold transition-colors flex items-center space-x-1">
                  <Lock className="w-3 h-3" />
                  <span>Admin / Seller Portal</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Help */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs">
              HELP
            </h4>
            <ul className="space-y-2 text-gray-400 text-xs">
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Payments (UPI &amp; Cards)
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Shipping &amp; Delivery
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Cancellation &amp; Returns
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  FAQ &amp; Sizing Chart
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Report an Issue
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Policy */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs">
              CONSUMER POLICY
            </h4>
            <ul className="space-y-2 text-gray-400 text-xs">
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Terms of Use
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Security &amp; Encryption
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Grievance Redressal
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-white transition-colors">
                  Zero COD Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Registered Office */}
          <div className="space-y-3 col-span-2 lg:col-span-2 border-t md:border-t-0 md:border-l border-gray-800 pt-6 md:pt-0 md:pl-8">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-7 h-7 rounded bg-blue-600 text-white font-black text-xs flex items-center justify-center">
                T&amp;T
              </div>
              <span className="font-extrabold text-base text-white">
                TEE AND TREND
              </span>
            </div>

            <p className="text-gray-400 text-[11px] leading-relaxed">
              India&apos;s leading urban streetwear label engineered by <strong className="text-white">Raj Solanki</strong>. 100% super-combed cotton, heavyweight 240+ GSM silhouettes, and direct merchant UPI integration.
            </p>

            <div className="space-y-1.5 text-[11px] text-gray-400">
              <div className="flex items-start space-x-2">
                <MapPin className="w-3.5 h-3.5 text-blue-400 flex-shrink-0 mt-0.5" />
                <span>Atelier &amp; Registered Office: S.G. Highway, Ahmedabad, Gujarat 380054, India</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                <span>rajsolanki23726@gmail.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                <span>+91 98765 43210 (Mon-Sat, 10 AM - 7 PM)</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. PAYMENT BADGES & COPYRIGHT STRIP */}
      <div className="border-t border-gray-800/80 bg-[#0d1217] py-4 px-4 text-[11px] text-gray-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center space-x-2">
            <span>Payment Channels Accepted:</span>
            <span className="px-2 py-0.5 rounded bg-gray-800 text-white font-bold text-[10px]">
              Dynamic UPI QR
            </span>
            <span className="px-2 py-0.5 rounded bg-gray-800 text-white font-bold text-[10px]">
              GPay / PhonePe / Paytm
            </span>
            <span className="px-2 py-0.5 rounded bg-gray-800 text-white font-bold text-[10px]">
              Razorpay
            </span>
            <span className="px-2 py-0.5 rounded bg-gray-800 text-white font-bold text-[10px]">
              Cards &amp; NetBanking
            </span>
          </div>

          <div>
            © 2026 <strong>TEE AND TREND</strong>. All rights reserved. Founded &amp; Curated by <strong>Raj Solanki</strong>.
          </div>

        </div>
      </div>

    </footer>
  );
};
