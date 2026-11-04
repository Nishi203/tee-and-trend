import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Heart, ShoppingBag, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export const QuickViewModal = () => {
  const { 
    quickViewProduct, 
    setQuickViewProduct, 
    theme, 
    addToCart, 
    toggleWishlist, 
    isInWishlist,
    setIsSizeGuideOpen,
    navigateTo 
  } = useStore();

  if (!quickViewProduct) return null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(quickViewProduct.sizes[0] || 'L');
  const [selectedColor, setSelectedColor] = useState(quickViewProduct.colors[0]?.name || 'Onyx');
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
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md">
      <div 
        className={`relative w-full max-w-4xl rounded-xl overflow-hidden shadow-2xl border transition-all ${
          theme === 'dark'
            ? 'bg-[#151515] border-[#2A2A2A] text-white'
            : 'bg-white border-zinc-200 text-black'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-black text-white hover:text-[#C6FF00] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* IMAGE PREVIEWS */}
          <div className="p-6 flex flex-col justify-between bg-black/30">
            <div className="aspect-[4/5] rounded-lg overflow-hidden bg-black/40 mb-3 border border-white/5">
              <img
                src={quickViewProduct.images[activeImageIndex] || quickViewProduct.images[0]}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Thumbnails */}
            <div className="flex space-x-2">
              {quickViewProduct.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-16 h-20 rounded overflow-hidden border-2 transition-all ${
                    activeImageIndex === idx ? 'border-[#C6FF00]' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* DETAILS & ACTIONS */}
          <div className="p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#C6FF00] text-black rounded">
                  {quickViewProduct.gsm}
                </span>
                <span className="text-xs font-mono text-zinc-400 uppercase">
                  {quickViewProduct.fit}
                </span>
              </div>

              <h2 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight leading-tight mb-2">
                {quickViewProduct.name}
              </h2>

              <div className="flex items-baseline space-x-3 mb-4">
                <span className="text-2xl font-black text-[#C6FF00]">
                  ₹{quickViewProduct.price.toLocaleString('en-IN')}
                </span>
                {quickViewProduct.originalPrice && (
                  <span className="text-sm font-mono line-through text-zinc-500">
                    ₹{quickViewProduct.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {quickViewProduct.discount && (
                  <span className="text-xs font-mono text-white bg-red-600 px-2 py-0.5 rounded">
                    {quickViewProduct.discount}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-6">
                {quickViewProduct.description}
              </p>

              {/* COLOR SELECTOR */}
              {quickViewProduct.colors && (
                <div className="mb-5">
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="text-zinc-400">COLOR:</span>
                    <span className="font-bold">{selectedColor}</span>
                  </div>
                  <div className="flex space-x-2">
                    {quickViewProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        className={`w-7 h-7 rounded-full border-2 transition-transform ${
                          selectedColor === c.name ? 'border-[#C6FF00] scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* SIZE SELECTOR */}
              <div className="mb-6">
                <div className="flex items-center justify-between text-xs font-mono mb-2">
                  <span className="text-zinc-400">SELECT SIZE:</span>
                  <button 
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-[#C6FF00] hover:underline"
                  >
                    Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.sizes.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[44px] h-10 px-3 rounded font-mono font-bold text-xs transition-all ${
                        selectedSize === sz
                          ? 'bg-[#C6FF00] text-black border-2 border-[#C6FF00]'
                          : 'bg-[#1D1D1D] text-zinc-300 border border-zinc-700 hover:border-zinc-500'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* QUANTITY */}
              <div className="flex items-center space-x-4 mb-6">
                <span className="text-xs font-mono text-zinc-400">QTY:</span>
                <div className="flex items-center border border-zinc-700 rounded bg-[#1D1D1D]">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 text-sm text-zinc-300 hover:text-white"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 font-mono text-sm font-bold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1 text-sm text-zinc-300 hover:text-white"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs font-mono text-emerald-400">
                  ● In Stock ({quickViewProduct.stock || 15} left)
                </span>
              </div>
            </div>

            {/* BUTTONS */}
            <div className="space-y-3 pt-4 border-t border-zinc-800">
              <div className="flex space-x-3">
                <button
                  onClick={handleAdd}
                  className="flex-1 py-3 px-4 rounded bg-[#C6FF00] hover:bg-[#b7ea00] text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors shadow-lg shadow-[#C6FF00]/20"
                >
                  <ShoppingBag className="w-4 h-4 fill-black/20" />
                  <span>Add to Bag • ₹{(quickViewProduct.price * quantity).toLocaleString('en-IN')}</span>
                </button>
                <button
                  onClick={() => toggleWishlist(quickViewProduct.id)}
                  className={`p-3 rounded border transition-colors ${
                    isFavorited
                      ? 'bg-red-500/20 border-red-500 text-red-400'
                      : 'border-zinc-700 hover:border-zinc-500 text-zinc-300'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isFavorited ? 'fill-red-500' : ''}`} />
                </button>
              </div>

              <button
                onClick={handleGoToDetails}
                className="w-full py-2 text-center text-xs font-mono text-zinc-400 hover:text-[#C6FF00] transition-colors"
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
