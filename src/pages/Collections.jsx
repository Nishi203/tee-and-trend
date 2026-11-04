import React from 'react';
import { useStore } from '../context/StoreContext';
import { editorialCollections } from '../data/productsData';
import { ProductCard } from '../components/ProductCard';
import { ArrowRight, Sparkles, Flame, Layers } from 'lucide-react';

export const Collections = () => {
  const { products, navigateTo, setSelectedCategory } = useStore();

  return (
    <div className="space-y-12 py-8 max-w-7xl mx-auto px-4 bg-[#F1F2F4]">
      
      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center max-w-4xl mx-auto shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Curated Streetwear Capsules
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-gray-900 uppercase tracking-tight mt-1">
          EDITORIAL COLLECTIONS
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-2 max-w-2xl mx-auto leading-relaxed">
          Each capsule drop represents a specific thematic exploration in streetwear architecture, heavyweight cotton knitting, and distressed textile treatments engineered by Raj Solanki.
        </p>
      </div>

      {/* COLLECTIONS LIST */}
      <div className="space-y-12">
        {editorialCollections.map((col, idx) => {
          const colProducts = products.slice(idx * 2, idx * 2 + 4);

          return (
            <div key={col.id} className="space-y-6">
              
              {/* EDITORIAL HERO BANNER */}
              <div className="relative h-80 sm:h-96 rounded-2xl overflow-hidden shadow-md">
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover object-center filter brightness-[0.6]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

                <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-between text-white">
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-blue-600 text-white rounded-md">
                      {col.season}
                    </span>
                    <span className="px-3 py-1 text-xs text-gray-200 bg-black/60 rounded-md border border-white/20">
                      {col.itemCount}
                    </span>
                  </div>

                  <div className="max-w-2xl">
                    <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight mb-2">
                      {col.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-200 leading-relaxed mb-4">
                      {col.tagline}
                    </p>
                    <button
                      onClick={() => {
                        setSelectedCategory('all');
                        navigateTo('shop');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider transition-all inline-flex items-center space-x-2 shadow-md"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* CAPSULE PRODUCTS PREVIEWS */}
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Featured Drops in this Capsule
                  </span>
                  <button 
                    onClick={() => navigateTo('shop')}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    View All in Shop →
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
