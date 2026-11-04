import React from 'react';
import { useStore } from '../context/StoreContext';
import { Zap, Flame, ShieldCheck } from 'lucide-react';

export const AnnouncementBar = () => {
  const { t, theme } = useStore();

  return (
    <div className={`relative overflow-hidden border-b transition-colors ${
      theme === 'dark' 
        ? 'bg-[#090909] border-[#222222] text-[#F5F5F5]' 
        : 'bg-[#111111] border-black text-[#F5F5F5]'
    }`}>
      <div className="flex items-center h-9 overflow-hidden whitespace-nowrap text-xs font-mono uppercase tracking-widest font-semibold">
        <div className="animate-ticker flex items-center space-x-12 select-none">
          <span className="flex items-center space-x-2">
            <Zap className="w-3.5 h-3.5 text-[#C6FF00] fill-[#C6FF00]" />
            <span className="text-[#C6FF00] font-black">WEAR YOUR VIBE.</span>
            <span className="text-zinc-400">|</span>
            <span>{t('announcement')}</span>
          </span>

          <span className="flex items-center space-x-2">
            <Flame className="w-3.5 h-3.5 text-[#C6FF00]" />
            <span className="text-white">DROP 04 IS 85% SOLD OUT</span>
            <span className="text-zinc-400">|</span>
            <span className="text-[#C6FF00]">280+ GSM FRENCH TERRY LUXURY</span>
          </span>

          <span className="flex items-center space-x-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C6FF00]" />
            <span>ORIGINAL URBAN STREETWEAR BY RAJ SOLANKI</span>
            <span className="text-zinc-400">|</span>
            <span>CASH ON DELIVERY &amp; ZERO-WAIT UPI AVAILABLE</span>
          </span>

          {/* Repeat for seamless ticker loop */}
          <span className="flex items-center space-x-2">
            <Zap className="w-3.5 h-3.5 text-[#C6FF00] fill-[#C6FF00]" />
            <span className="text-[#C6FF00] font-black">WEAR YOUR VIBE.</span>
            <span className="text-zinc-400">|</span>
            <span>{t('announcement')}</span>
          </span>

          <span className="flex items-center space-x-2">
            <Flame className="w-3.5 h-3.5 text-[#C6FF00]" />
            <span className="text-white">DROP 04 IS 85% SOLD OUT</span>
            <span className="text-zinc-400">|</span>
            <span className="text-[#C6FF00]">280+ GSM FRENCH TERRY LUXURY</span>
          </span>
        </div>
      </div>
    </div>
  );
};
