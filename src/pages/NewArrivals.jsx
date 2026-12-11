import React from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Flame, ArrowRight, Zap } from 'lucide-react';

export const NewArrivals = () => {
  const { products, navigateTo } = useStore();

  const newArrivalsList = products.filter(p => p.isNewDrop);

  return (
    <div className="min-h-screen bg-white">

      {/* HERO HEADER */}
      <div className="bg-zinc-950 text-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 py-20 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-mono text-zinc-300 mb-6">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span>DROP 04 LIVE NOW • LIMITED UNITS</span>
          </div>
          
          <h1 className="font-display text-5xl sm:text-7xl font-black uppercase tracking-tight leading-none mb-6">
            NEW<br />ARRIVALS
          </h1>
          
          <p className="font-sans text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed mb-8">
            Freshly engineered from our cutting studio. Built with 240+ GSM combed French Terry cotton,
            distressed stone washes, and bold back graphics.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-zinc-400">
            <span className="flex items-center gap-1.5"><Zap className="w-3 h-3 text-emerald-400" /> 100% Original Design</span>
            <span className="flex items-center gap-1.5"><Zap className="w-3 h-3 text-emerald-400" /> Pre-Shrunk Bio-Washed Cotton</span>
            <span className="flex items-center gap-1.5"><Zap className="w-3 h-3 text-emerald-400" /> Free Shipping Above ₹999</span>
          </div>
        </div>

        {/* decorative lines */}
        <div className="absolute top-0 left-0 w-px h-full bg-white/5" style={{left:'10%'}} />
        <div className="absolute top-0 left-0 w-px h-full bg-white/5" style={{left:'90%'}} />
      </div>

      {/* PRODUCTS SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-2">Fresh From The Studio</p>
            <h2 className="font-display text-2xl font-black uppercase text-zinc-950">
              {newArrivalsList.length} NEW DROPS
            </h2>
          </div>
          <button
            onClick={() => navigateTo('shop')}
            className="flex items-center gap-1.5 text-xs font-sans font-bold text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            Browse All Catalog <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {newArrivalsList.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {newArrivalsList.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <p className="font-display text-2xl text-zinc-300 uppercase">More drops coming soon</p>
            <button onClick={() => navigateTo('shop')} className="mt-6 px-6 py-3 bg-zinc-950 text-white text-xs font-sans font-bold uppercase tracking-widest rounded-full">
              Shop Current Catalog
            </button>
          </div>
        )}

      </div>

      {/* BOTTOM STRIP */}
      <div className="border-t border-zinc-100 bg-zinc-50 py-10 text-center">
        <p className="font-mono text-xs text-zinc-400 uppercase tracking-widest mb-4">Never miss a drop</p>
        <p className="font-sans text-sm text-zinc-700 mb-4">Follow <strong>@teeandtrend</strong> on Instagram for exclusive early access</p>
        <button
          onClick={() => navigateTo('shop')}
          className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-950 text-white font-sans font-bold text-xs uppercase tracking-widest rounded-full hover:bg-zinc-800 transition-all"
        >
          Explore All Drops <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};
