import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Heart, ShoppingBag, X, Star, ChevronRight, Ruler } from 'lucide-react';

export const WishlistDrawer = () => {
  const { 
    isWishlistOpen,
    setIsWishlistOpen,
    wishlist,
    products,
    addToCart,
    toggleWishlist,
    navigateTo
  } = useStore();

  if (!isWishlistOpen) return null;

  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setIsWishlistOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 flex pl-10 max-w-full">
        <div className="w-screen max-w-md flex flex-col bg-white border-l border-zinc-200 shadow-2xl text-zinc-900">
          
          {/* HEADER */}
          <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <Heart className="w-5 h-5 text-red-500 fill-red-500" />
              <h2 className="font-extrabold text-sm uppercase tracking-wider text-zinc-950">
                Saved Items
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] font-mono font-bold">
                {wishlist.length}
              </span>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* WISHLIST ITEMS */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {wishlistProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-zinc-100 flex items-center justify-center">
                  <Heart className="w-7 h-7 text-zinc-300" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-zinc-950">No Saved Pieces</h3>
                  <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
                    Tap the heart icon on any drop to save it for later reference.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsWishlistOpen(false);
                    navigateTo('shop');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-zinc-950 text-white font-bold text-xs uppercase tracking-wider"
                >
                  Explore Drops
                </button>
              </div>
            ) : (
              wishlistProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-3.5 p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50 hover:border-zinc-300 transition-colors"
                >
                  <button
                    onClick={() => {
                      setIsWishlistOpen(false);
                      navigateTo('product-detail', product);
                    }}
                    className="w-20 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-zinc-100 border border-zinc-200"
                  >
                    <img
                      src={product.images?.[0] || '/images/tee-f1-beige.jpeg'}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
                    />
                  </button>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <h4 className="text-xs font-bold text-zinc-950 leading-snug line-clamp-2">
                      {product.name}
                    </h4>
                    <div className="text-[10px] font-mono text-zinc-500 uppercase font-semibold">
                      {product.category} • {product.gsm}
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-sm font-black text-zinc-950 font-mono">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="text-[11px] text-zinc-400 line-through font-mono">
                          ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => {
                          addToCart(product, product.sizes?.[0] || 'L', product.colors?.[0]?.name, 1);
                        }}
                        className="flex-1 py-1.5 rounded-lg bg-zinc-950 hover:bg-black text-white font-bold text-[11px] uppercase tracking-wider font-mono text-center transition-colors"
                      >
                        Add to Bag
                      </button>
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                        title="Remove from Wishlist"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
