import React from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Flame, Clock, Sparkles, ShieldCheck } from 'lucide-react';

export const NewArrivals = () => {
  const { products, navigateTo } = useStore();

  const newArrivalsList = products.filter(p => p.isNewDrop);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 bg-[#F1F2F4]">
      
      {/* HEADER */}
      <div className="rounded-2xl overflow-hidden bg-white border border-gray-200 p-8 sm:p-10 text-center shadow-xs">
        <div className="max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-600 text-xs font-bold uppercase tracking-wider">
            <Flame className="w-4 h-4 text-red-600" />
            <span>DROP 04 LIVE NOW • LIMITED UNITS</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-gray-900">
            NEW STREETWEAR ARRIVALS
          </h1>

          <p className="text-xs sm:text-sm text-gray-500 max-w-xl mx-auto leading-relaxed">
            Freshly engineered from our cutting studio. Built with 240+ GSM combed French Terry cotton, distressed stone washes, and bold back graphics.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs font-semibold text-gray-600">
            <span>✓ 100% Original Design</span>
            <span>✓ Pre-Shrunk Bio-Washed Cotton</span>
            <span>✓ Free Express Shipping Above ₹999</span>
          </div>
        </div>
      </div>

      {/* PRODUCTS GRID */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
        <div className="flex justify-between items-center mb-6 pb-3 border-b border-gray-100">
          <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
            Showing <strong className="text-blue-600">{newArrivalsList.length}</strong> New Drops
          </span>
          <button 
            onClick={() => navigateTo('shop')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
          >
            Browse All Streetwear Catalog →
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {newArrivalsList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

    </div>
  );
};
