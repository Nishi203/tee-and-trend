import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, Truck, Zap, Sparkles } from 'lucide-react';

export const AnnouncementBar = () => {
  return (
    <div className="bg-[#131921] text-gray-200 text-xs py-1.5 px-4 border-b border-gray-800 select-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left Badge */}
        <div className="hidden md:flex items-center space-x-2 text-[11px] text-gray-300">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px]">
            PLUS
          </span>
          <span>India&apos;s #1 Streetwear Mega Store • Curated by <strong>Raj Solanki</strong></span>
        </div>

        {/* Center Deal Flash */}
        <div className="flex-1 md:flex-initial flex items-center justify-center space-x-2 font-medium text-[11px] sm:text-xs">
          <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
          <span className="text-white font-bold">BIG DROP SALE:</span>
          <span className="text-amber-300">Get Flat ₹100 Off with Dynamic UPI QR</span>
          <span className="hidden sm:inline text-gray-400">• Code: <strong className="text-white">VIBE100</strong></span>
        </div>

        {/* Right Assurance */}
        <div className="hidden lg:flex items-center space-x-4 text-[11px] text-gray-300">
          <div className="flex items-center space-x-1">
            <Truck className="w-3.5 h-3.5 text-green-400" />
            <span>Free Express Delivery over ₹999</span>
          </div>
          <div className="flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            <span>100% Original Brand Guaranteed</span>
          </div>
        </div>

      </div>
    </div>
  );
};
