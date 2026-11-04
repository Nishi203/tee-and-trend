import React from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Flame, Clock, Sparkles, ShieldCheck } from 'lucide-react';

export const NewArrivals = () => {
  const { products, navigateTo } = useStore();

  const newArrivalsList = products.filter(p => p.isNewDrop);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* HEADER */}
      <div className="relative rounded-2xl overflow-hidden bg-[#151515] border border-[#2B2B2B] p-8 sm:p-12 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#C6FF00]/10 border border-[#C6FF00]/40 text-[#C6FF00] text-xs font-mono font-bold tracking-widest uppercase">
            <Flame className="w-4 h-4" />
            <span>DROP 04 IS ACTIVE // LIMITED PRODUCTION RUN</span>
          </div>

          <h1 className="font-display font-black text-4xl sm:text-6xl uppercase tracking-tight text-white">
            NEW ARRIVALS 2026
          </h1>

          <p className="text-sm text-zinc-300 font-mono max-w-xl mx-auto">
            Freshly engineered from our cutting studio. Built with 280+ GSM combed French Terry cotton, distressed washes, and distorted metallic graphics.
          </p>

          <div className="flex items-center justify-center space-x-6 pt-4 text-xs font-mono text-zinc-400">
            <span>● 100% Original Design</span>
            <span>● Hand-numbered Tags</span>
            <span>● Zero Restock Guarantee</span>
          </div>
        </div>
      </div>

      {/* PRODUCTS GRID */}
      <div>
        <div className="flex justify-between items-center mb-6 pb-3 border-b border-zinc-800">
          <span className="text-xs font-mono text-zinc-400 uppercase">
            SHOWING <strong className="text-[#C6FF00]">{newArrivalsList.length}</strong> NEW DROPS
          </span>
          <button 
            onClick={() => navigateTo('shop')}
            className="text-xs font-mono text-[#C6FF00] hover:underline"
          >
            Browse All Archive Grails →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivalsList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

    </div>
  );
};
