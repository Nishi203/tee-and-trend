import React from 'react';
import { useStore } from '../context/StoreContext';
import { X, Heart, Trash2, ShoppingCart, ArrowRight } from 'lucide-react';

export const WishlistDrawer = () => {
  const { 
    isWishlistOpen, 
    setIsWishlistOpen, 
    wishlist, 
    toggleWishlist, 
    products, 
    addToCart, 
    navigateTo, 
    t 
  } = useStore();

  if (!isWishlistOpen) return null;

  const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

  const handleMoveAllToBag = () => {
    wishlistedProducts.forEach(prod => {
      addToCart(prod, prod.sizes[0] || 'L', prod.colors?.[0]?.name, 1);
    });
    setIsWishlistOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsWishlistOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md shadow-2xl flex flex-col bg-white border-l border-gray-200 text-gray-900">
          
          {/* HEADER */}
          <div className="p-4 sm:p-5 border-b border-gray-200 flex items-center justify-between bg-white">
            <div className="flex items-center space-x-2">
              <Heart className="w-5 h-5 text-red-500 fill-red-500" />
              <h2 className="font-extrabold text-base text-gray-900">
                Your Saved Wishlist ({wishlistedProducts.length})
              </h2>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* LIST */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {wishlistedProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-400">
                  <Heart className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-base text-gray-800">No Saved Items</h3>
                <p className="text-xs text-gray-500 max-w-xs">
                  Click the heart icon on any product to save it to your wishlist.
                </p>
                <button
                  onClick={() => {
                    setIsWishlistOpen(false);
                    navigateTo('shop');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-sm hover:bg-blue-700 transition-all"
                >
                  Explore Drops
                </button>
              </div>
            ) : (
              wishlistedProducts.map((product) => (
                <div 
                  key={product.id}
                  className="flex space-x-3.5 p-3 rounded-xl border border-gray-200 bg-white hover:border-gray-300 transition-all shadow-xs"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-20 h-24 object-cover rounded-lg bg-gray-100 border border-gray-100 flex-shrink-0 cursor-pointer"
                    onClick={() => {
                      setIsWishlistOpen(false);
                      navigateTo('product-detail', product);
                    }}
                  />

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between">
                        <h4 
                          onClick={() => {
                            setIsWishlistOpen(false);
                            navigateTo('product-detail', product);
                          }}
                          className="font-bold text-xs text-gray-900 line-clamp-2 leading-snug cursor-pointer hover:text-blue-600"
                        >
                          {product.name}
                        </h4>
                        <button
                          onClick={() => toggleWishlist(product.id)}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors ml-1"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-xs font-black text-gray-900 mt-1">
                        ₹{product.price.toLocaleString('en-IN')}
                        {product.originalPrice && (
                          <span className="text-gray-400 font-normal line-through ml-1.5 text-[11px]">
                            ₹{product.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        addToCart(product, product.sizes[0] || 'L', product.colors?.[0]?.name, 1);
                        toggleWishlist(product.id);
                      }}
                      className="mt-2 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-xs transition-all"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Move to Cart</span>
                    </button>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* FOOTER */}
          {wishlistedProducts.length > 0 && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleMoveAllToBag}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wide flex items-center justify-center space-x-2 shadow-sm transition-all"
              >
                <span>Move All to Shopping Bag</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
