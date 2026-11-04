import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Heart, ShoppingCart, ShieldCheck, Truck, RefreshCw, Star, Zap } from 'lucide-react';

export const QuickViewModal = () => {
  const { 
    quickViewProduct, 
    setQuickViewProduct, 
    addToCart, 
    toggleWishlist, 
    isInWishlist,
    setIsSizeGuideOpen,
    navigateTo 
  } = useStore();

  if (!quickViewProduct) return null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(quickViewProduct.sizes?.[0] || 'L');
  const [selectedColor, setSelectedColor] = useState(quickViewProduct.colors?.[0]?.name || 'Standard');
  const [quantity, setQuantity] = useState(1);

  const isFavorited = isInWishlist(quickViewProduct.id);

  const handleAdd = () => {
    addToCart(quickViewProduct, selectedSize, selectedColor, quantity);
    setQuickViewProduct(null);
  };

  const handleGoToDetails = () => {
    navigateTo('product-detail', quickViewProduct);
    setQuickViewProduct(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-white text-gray-900 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* IMAGE PREVIEWS */}
          <div className="p-6 flex flex-col justify-between bg-gray-50 border-r border-gray-200">
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white mb-3 border border-gray-200 shadow-inner">
              <img
                src={quickViewProduct.images[activeImageIndex] || quickViewProduct.images[0]}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Thumbnails */}
            <div className="flex space-x-2 overflow-x-auto">
              {quickViewProduct.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-14 h-16 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                    activeImageIndex === idx ? 'border-blue-600 shadow-sm' : 'border-gray-200'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* DETAILS */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">
                  TEE AND TREND • STREETWEAR
                </span>
                <h3 className="font-extrabold text-xl sm:text-2xl text-gray-900 leading-tight">
                  {quickViewProduct.name}
                </h3>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="px-1.5 py-0.5 rounded bg-green-700 text-white font-bold text-[10px] flex items-center space-x-1">
                    <span>{quickViewProduct.rating || '4.9'}</span>
                    <Star className="w-2.5 h-2.5 fill-white text-white" />
                  </span>
                  <span className="text-xs text-gray-400 font-medium">
                    {quickViewProduct.gsm} • {quickViewProduct.fit}
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black text-gray-900">
                  ₹{quickViewProduct.price}
                </span>
                {quickViewProduct.originalPrice && (
                  <span className="text-xs text-gray-400 line-through">
                    ₹{quickViewProduct.originalPrice}
                  </span>
                )}
                {quickViewProduct.discount && (
                  <span className="text-xs font-bold text-green-600">
                    ({quickViewProduct.discount})
                  </span>
                )}
              </div>

              {/* Sizes */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-gray-700 uppercase">Size</span>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-xs text-blue-600 hover:underline font-semibold"
                  >
                    Size Guide
                  </button>
                </div>
                <div className="flex gap-2">
                  {quickViewProduct.sizes?.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`h-9 px-3 rounded-lg text-xs font-bold transition-all border ${
                        selectedSize === sz
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
                {quickViewProduct.description}
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <div className="flex space-x-2">
                <button
                  onClick={handleAdd}
                  className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add To Cart</span>
                </button>
                <button
                  onClick={() => toggleWishlist(quickViewProduct.id)}
                  className={`p-3 rounded-xl border transition-all ${
                    isFavorited
                      ? 'border-red-200 bg-red-50 text-red-500'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  }`}
                  title="Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500' : ''}`} />
                </button>
              </div>

              <button
                onClick={handleGoToDetails}
                className="w-full text-center py-2 text-xs font-bold text-blue-600 hover:underline"
              >
                View Full Product Specifications &amp; Reviews →
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
