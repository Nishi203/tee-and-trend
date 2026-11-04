import React from 'react';
import { useStore } from '../context/StoreContext';
import { editorialCollections } from '../data/productsData';
import { ProductCard } from '../components/ProductCard';
import { ArrowRight, Sparkles, Flame, Layers } from 'lucide-react';

export const Collections = () => {
  const { products, navigateTo, setSelectedCategory } = useStore();

  return (
    <div className="space-y-16 py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* HEADER */}
      <div className="border-b border-zinc-800 pb-8 text-center max-w-3xl mx-auto">
        <span className="text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
          CURATED RUNWAY SERIES
        </span>
        <h1 className="font-display font-black text-4xl sm:text-6xl uppercase tracking-tight text-white mt-2">
          EDITORIAL COLLECTIONS
        </h1>
        <p className="text-sm text-zinc-400 font-mono mt-2">
          Each capsule drop represents a specific thematic exploration in streetwear architecture, heavyweight cotton knitting, and distressed textile treatments.
        </p>
      </div>

      {/* COLLECTIONS LIST */}
      <div className="space-y-24">
        {editorialCollections.map((col, idx) => {
          // Associated products
          const colProducts = products.slice(idx * 2, idx * 2 + 3);

          return (
            <div key={col.id} className="space-y-8">
              
              {/* EDITORIAL HERO BANNER */}
              <div className="relative h-96 sm:h-[450px] rounded-2xl overflow-hidden border border-[#2D2D2D] shadow-2xl">
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover object-center filter brightness-[0.55]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

                <div className="absolute inset-0 p-8 sm:p-12 flex flex-col justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="px-3 py-1 text-xs font-mono font-black uppercase tracking-widest bg-[#C6FF00] text-black rounded">
                      {col.season}
                    </span>
                    <span className="px-3 py-1 text-xs font-mono text-zinc-300 bg-black/60 rounded border border-white/20">
                      {col.itemCount}
                    </span>
                  </div>

                  <div className="max-w-2xl">
                    <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white mb-2">
                      {col.title}
                    </h2>
                    <p className="text-sm sm:text-base text-zinc-300 font-sans leading-relaxed mb-6">
                      {col.tagline}
                    </p>
                    <button
                      onClick={() => navigateTo('shop')}
                      className="px-6 py-3 rounded bg-white hover:bg-[#C6FF00] text-black font-extrabold text-xs uppercase font-mono tracking-wider transition-colors inline-flex items-center space-x-2"
                    >
                      <span>Explore Entire Capsule</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* CAPSULE PRODUCTS PREVIEWS */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">
                    FEATURED CAPSULE PIECES
                  </span>
                  <button 
                    onClick={() => navigateTo('shop')}
                    className="text-xs font-mono text-[#C6FF00] hover:underline"
                  >
                    View All →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {colProducts.map((prod) => (
                    <ProductCard key={prod.id} product={prod} />
                  ))}
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
