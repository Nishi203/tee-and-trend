import React from 'react';
import { useStore } from '../context/StoreContext';
import { Zap, Flame, ShieldCheck, Radio } from 'lucide-react';

export const AnnouncementBar = () => {
  const { t, theme } = useStore();

  return (
    <div className={`relative overflow-hidden border-b transition-colors select-none ${
      theme === 'dark' 
        ? 'bg-[#000000] border-white/10 text-white' 
        : 'bg-[#111111] border-black text-white'
    }`}>
      <div className="flex items-center h-8 overflow-hidden whitespace-nowrap text-[11px] font-mono tracking-widest uppercase font-semibold">
        <div className="animate-ticker flex items-center space-x-12">
          
          <span className="flex items-center space-x-2.5">
            <Radio className="w-3 h-3 text-[#C6FF00] animate-pulse" />
            <span className="text-[#C6FF00] font-black">DROP 04 LIVE</span>
            <span className="text-zinc-600">//</span>
            <span className="text-zinc-300">WEAR YOUR VIBE</span>
            <span className="text-zinc-600">//</span>
            <span className="text-zinc-400">280+ GSM FRENCH TERRY HEAVYWEIGHT</span>
          </span>

          <span className="flex items-center space-x-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF00]"></span>
            <span className="text-white">FREE EXPRESS SHIPPING ACROSS INDIA OVER ₹999</span>
            <span className="text-zinc-600">//</span>
            <span className="text-[#C6FF00]">PREPAID INSTANT DYNAMIC UPI &amp; RAZORPAY</span>
          </span>

          <span className="flex items-center space-x-2.5">
            <span className="text-zinc-500">MUMBAI • DELHI • AHMEDABAD • SHINJUKU</span>
            <span className="text-zinc-600">//</span>
            <span className="text-white font-bold">ATELIER RAJ SOLANKI</span>
          </span>

          {/* Repeat */}
          <span className="flex items-center space-x-2.5">
            <Radio className="w-3 h-3 text-[#C6FF00] animate-pulse" />
            <span className="text-[#C6FF00] font-black">DROP 04 LIVE</span>
            <span className="text-zinc-600">//</span>
            <span className="text-zinc-300">WEAR YOUR VIBE</span>
            <span className="text-zinc-600">//</span>
            <span className="text-zinc-400">280+ GSM FRENCH TERRY HEAVYWEIGHT</span>
          </span>

          <span className="flex items-center space-x-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF00]"></span>
            <span className="text-white">FREE EXPRESS SHIPPING ACROSS INDIA OVER ₹999</span>
            <span className="text-zinc-600">//</span>
            <span className="text-[#C6FF00]">PREPAID INSTANT DYNAMIC UPI &amp; RAZORPAY</span>
          </span>

        </div>
      </div>
    </div>
  );
};
