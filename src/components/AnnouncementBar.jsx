import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Truck, ShieldCheck, Zap, Sparkles, MessageCircle, Lock } from 'lucide-react';

export const AnnouncementBar = () => {
  const { setIsAdminLoginModalOpen, isAdminLoggedIn, navigateTo } = useStore();

  const announcements = [
    {
      icon: Truck,
      text: "FLAT ₹40 SHIPPING IN MORBI • ₹60 SHIPPING ACROSS INDIA",
      highlight: "FAST DISPATCH"
    },
    {
      icon: Sparkles,
      text: "HEAVYWEIGHT 240+ GSM COMBED COTTON // DROP SHOULDER BOXY CUTS",
      highlight: "ATELIER QUALITY"
    },
    {
      icon: Zap,
      text: "USE EXCLUSIVE CODE 'VIBE15' FOR 15% VIP DISCOUNT AT CHECKOUT",
      highlight: "LIMITED DROP"
    },
    {
      icon: ShieldCheck,
      text: "DIRECT MERCHANT UPI QR & RAZORPAY // 100% PREPAID TRUST",
      highlight: "FOUNDER: RAJ SOLANKI"
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [announcements.length]);

  const current = announcements[currentIndex];
  const Icon = current.icon;

  return (
    <div className="bg-zinc-950 text-zinc-300 text-[11px] py-2 px-4 border-b border-zinc-800/80 select-none tracking-wide">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left: Brand Origin */}
        <div className="hidden lg:flex items-center space-x-2 text-zinc-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-zinc-200">TEE &amp; TREND ATELIER</span>
          <span className="text-zinc-600">•</span>
          <span className="text-zinc-400">Ahmedabad, India</span>
        </div>

        {/* Center: Dynamic Announcement Ticker */}
        <div className="flex-1 flex items-center justify-center space-x-2.5 transition-all duration-300">
          <Icon className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
          <span className="font-bold tracking-wider text-white text-center">
            {current.text}
          </span>
          <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-zinc-800 text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest border border-zinc-700">
            {current.highlight}
          </span>
        </div>

        {/* Right: WhatsApp Concierge & Support */}
        <div className="hidden md:flex items-center space-x-4 text-zinc-400 text-[11px]">
          <a
            href="https://wa.me/919601570814?text=Hi%20Raj,%20I%20have%20an%20inquiry%20about%20TEE%20AND%20TREND"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 text-zinc-300 hover:text-emerald-400 transition-colors"
            title="Chat with Store Support on WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-medium font-sans">WhatsApp: +91 96015 70814</span>
          </a>
          <span className="text-zinc-700">•</span>
          <span className="text-zinc-400 font-mono text-[10px]">DIRECT TO RAJ SOLANKI</span>
        </div>

      </div>
    </div>
  );
};
