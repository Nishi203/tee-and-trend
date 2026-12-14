import React from 'react';
import { useStore } from '../context/StoreContext';
import { editorialCollections } from '../data/productsData';
import { ProductCard } from '../components/ProductCard';
import { ArrowRight } from 'lucide-react';

export const Collections = () => {
  const { products, navigateTo, setSelectedCategory } = useStore();

  return (
    <div className="min-h-screen bg-white">
      {/* PAGE HERO */}
      <div className="bg-zinc-950 text-white py-20 px-6 text-center">
        <p className="text-xs font-mono tracking-[0.3em] text-zinc-400 uppercase mb-4">TEE AND TREND / CAPSULE DROPS</p>
        <h1 className="font-display text-5xl sm:text-7xl font-black uppercase tracking-tight leading-none mb-6">
          EDITORIAL<br />COLLECTIONS
        </h1>
        <p className="font-sans text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
          Thematic explorations in heavyweight cotton architecture. Each capsule is a limited drop engineered by TEE AND TREND.
        </p>
      </div>

      {/* COLLECTIONS LIST */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-24">
        {editorialCollections.map((col, idx) => {
          const colProducts = products.slice(idx * 2, idx * 2 + 4);
          const isEven = idx % 2 === 0;

          return (
            <div key={col.id} className="space-y-8">
              
              {/* EDITORIAL HERO BANNER */}
              <div className="relative h-[420px] sm:h-[520px] rounded-2xl overflow-hidden">
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover object-center"
                  style={{ filter: 'brightness(0.5)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                <div className="absolute inset-0 p-8 sm:p-14 flex flex-col justify-between text-white">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-widest bg-white/10 backdrop-blur-sm border border-white/20 rounded text-white">
                      {col.season}
                    </span>
                    <span className="px-3 py-1 text-[10px] font-mono text-zinc-300 bg-black/40 rounded border border-white/10">
                      {col.itemCount}
                    </span>
                  </div>

                  <div className={`max-w-2xl ${isEven ? '' : 'ml-auto text-right'}`}>
                    <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight mb-3 leading-none">
                      {col.title}
                    </h2>
                    <p className="font-sans text-sm text-zinc-300 leading-relaxed mb-6 max-w-md">
                      {col.tagline}
                    </p>
                    <button
                      onClick={() => {
                        setSelectedCategory('all');
                        navigateTo('shop');
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-white text-zinc-950 font-sans font-bold text-xs uppercase tracking-widest rounded-full hover:bg-zinc-100 transition-all"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* CAPSULE PRODUCTS GRID */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Featured Drops</p>
                    <h3 className="font-display text-lg font-bold uppercase text-zinc-950">{col.title}</h3>
                  </div>
                  <button
                    onClick={() => navigateTo('shop')}
                    className="text-xs font-sans font-bold text-zinc-500 hover:text-zinc-900 flex items-center gap-1 transition-colors"
                  >
                    View All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {colProducts.map((prod) => (
                    <ProductCard key={prod.id} product={prod} />
                  ))}
                </div>
              </div>

              {/* Divider (not last) */}
              {idx < editorialCollections.length - 1 && (
                <div className="border-t border-zinc-100" />
              )}

            </div>
          );
        })}
      </div>

      {/* BOTTOM CTA */}
      <div className="bg-zinc-950 py-16 px-6 text-center">
        <p className="font-mono text-xs text-zinc-400 tracking-widest uppercase mb-4">Looking for more?</p>
        <h2 className="font-display text-3xl font-black uppercase text-white mb-6">BROWSE THE FULL CATALOG</h2>
        <button
          onClick={() => navigateTo('shop')}
          className="inline-flex items-center gap-2 px-8 py-4 bg-white text-zinc-950 font-sans font-bold text-xs uppercase tracking-widest rounded-full hover:bg-zinc-100 transition-all"
        >
          Shop All Streetwear <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
