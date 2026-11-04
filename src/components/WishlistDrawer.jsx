import React from 'react';
import { useStore } from '../context/StoreContext';
import { X, Heart, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

export const WishlistDrawer = () => {
  const { 
    isWishlistOpen, 
    setIsWishlistOpen, 
    wishlist, 
    toggleWishlist, 
    products, 
    addToCart, 
    navigateTo, 
    theme,
    t 
  } = useStore();

  if (!isWishlistOpen) return null;

  const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

  const handleMoveAllToBag = () => {
    wishlistedProducts.forEach(prod => {
      addToCart(prod, prod.sizes[0] || 'L', prod.colors[0]?.name, 1);
    });
    setIsWishlistOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={() => setIsWishlistOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div 
          className={`w-screen max-w-md shadow-2xl flex flex-col transition-transform ${
            theme === 'dark' 
              ? 'bg-[#151515] border-l border-[#262626] text-white' 
              : 'bg-white border-l border-zinc-200 text-black'
          }`}
        >
          {/* HEADER */}
          <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Heart className="w-5 h-5 text-[#C6FF00] fill-[#C6FF00]" />
              <h2 className="font-display font-extrabold text-base tracking-wider uppercase">
                {t('wishlist')} ({wishlistedProducts.length})
              </h2>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="p-2 rounded hover:bg-zinc-800/50 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* LIST */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {wishlistedProducts.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-zinc-800/50 flex items-center justify-center mb-4">
                  <Heart className="w-8 h-8 text-zinc-500" />
                </div>
                <h3 className="font-display font-bold text-lg mb-1">No Saved Grails</h3>
                <p className="text-xs text-zinc-400 max-w-xs mb-6">
                  Save pieces to your vault to keep track of limited drops and restocks.
                </p>
                <button
                  onClick={() => {
                    setIsWishlistOpen(false);
                    navigateTo('shop');
                  }}
                  className="px-6 py-2.5 rounded bg-[#C6FF00] text-black font-extrabold text-xs uppercase tracking-wider hover:bg-[#b0e800] transition-colors"
                >
                  {t('startShopping')}
                </button>
              </div>
            ) : (
              wishlistedProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex space-x-3.5 p-3 rounded-lg bg-[#1D1D1D] border border-zinc-800"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="w-20 h-24 object-cover rounded bg-black flex-shrink-0 cursor-pointer"
                    onClick={() => {
                      setIsWishlistOpen(false);
                      navigateTo('product-detail', p);
                    }}
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 
                          onClick={() => {
                            setIsWishlistOpen(false);
                            navigateTo('product-detail', p);
                          }}
                          className="font-display font-bold text-xs leading-snug line-clamp-2 hover:text-[#C6FF00] cursor-pointer"
                        >
                          {p.name}
                        </h4>
                        <button
                          onClick={() => toggleWishlist(p.id)}
                          className="text-zinc-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center space-x-2 text-[11px] font-mono text-zinc-400 mt-1">
                        <span className="text-[#C6FF00]">{p.gsm.split(' ')[0]} GSM</span>
                        <span>•</span>
                        <span>{p.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <span className="font-mono font-extrabold text-sm text-white">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      <button
                        onClick={() => {
                          addToCart(p, p.sizes[0] || 'L', p.colors[0]?.name, 1);
                        }}
                        className="py-1 px-3 rounded bg-[#C6FF00] hover:bg-[#b5ea00] text-black font-bold text-xs flex items-center space-x-1.5 transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 fill-black/20" />
                        <span>Move to Bag</span>
                      </button>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* FOOTER ACTIONS */}
          {wishlistedProducts.length > 0 && (
            <div className="p-5 border-t border-zinc-800 bg-[#111111]">
              <button
                onClick={handleMoveAllToBag}
                className="w-full py-3 px-4 rounded bg-[#C6FF00] hover:bg-[#b5ea00] text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-xl shadow-[#C6FF00]/20"
              >
                <span>Move All to Bag ({wishlistedProducts.length})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
