import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Heart, ShoppingBag, Star, Sparkles } from 'lucide-react';

export const QuickViewModal = () => {
  const { 
    quickViewProduct, 
    setQuickViewProduct, 
    addToCart, 
    toggleWishlist, 
    isInWishlist,
    setIsSizeGuideOpen,
    openCustomiseModal,
    navigateTo 
  } = useStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('L');
  const [selectedColor, setSelectedColor] = useState('Standard');
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  React.useEffect(() => {
    if (quickViewProduct) {
      setActiveImageIndex(0);
      setSelectedSize(quickViewProduct.sizes?.[0] || 'L');
      setSelectedColor(quickViewProduct.colors?.[0]?.name || 'Standard');
      setSelectedColorIndex(0);
      setQuantity(1);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const isFavorited = isInWishlist(quickViewProduct.id);
  const colorOptions = Array.isArray(quickViewProduct.colors) && quickViewProduct.colors.length > 0
    ? quickViewProduct.colors
    : [];
  const galleryImages = colorOptions.some(c => c.image)
    ? colorOptions.map((c, idx) => c.image || quickViewProduct.images?.[idx] || quickViewProduct.images?.[0] || '/images/tee-f1-beige.jpeg')
    : (quickViewProduct.images && quickViewProduct.images.length > 0 ? quickViewProduct.images : ['/images/tee-f1-beige.jpeg']);

  const handleSelectColor = (clr, idx) => {
    setSelectedColor(clr.name);
    setSelectedColorIndex(idx);
    if (clr.image) {
      const matchIdx = galleryImages.indexOf(clr.image);
      setActiveImageIndex(matchIdx >= 0 ? matchIdx : idx);
    } else if (idx < galleryImages.length) {
      setActiveImageIndex(idx);
    }
  };

  const handleAdd = () => {
    addToCart(quickViewProduct, selectedSize, selectedColor, quantity);
    setQuickViewProduct(null);
  };

  const handleGoToDetails = () => {
    navigateTo('product-detail', quickViewProduct);
    setQuickViewProduct(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={() => setQuickViewProduct(null)}
    >
      <div 
        className="relative w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl border border-zinc-200 bg-white text-zinc-900 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition-colors shadow-sm border border-zinc-200"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* IMAGE COLUMN */}
          <div className="bg-zinc-50 border-r border-zinc-100 p-5 flex flex-col gap-3">
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white border border-zinc-100">
              <div
                className="flex h-full w-full transition-transform duration-300 ease-out"
                style={{ transform: `translateX(-${Math.min(activeImageIndex, galleryImages.length - 1) * 100}%)` }}
              >
                {galleryImages.map((imgSrc, idx) => (
                  <img
                    key={idx}
                    src={imgSrc}
                    alt={`${quickViewProduct.name} ${idx + 1}`}
                    className="w-full h-full object-cover object-center flex-shrink-0"
                    onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
                  />
                ))}
              </div>
            </div>

            {/* Thumbnails */}
            {galleryImages.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveImageIndex(idx);
                      if (colorOptions[idx]) {
                        setSelectedColor(colorOptions[idx].name);
                        setSelectedColorIndex(idx);
                      }
                    }}
                    className={`w-14 h-16 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                      activeImageIndex === idx ? 'border-zinc-900' : 'border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* DETAILS COLUMN */}
          <div className="p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              
              {/* Brand + Name */}
              <div>
                <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest block mb-1.5">
                  TEE AND TREND · STREETWEAR
                </span>
                <h3 className="font-display font-black text-xl sm:text-2xl text-zinc-950 leading-tight uppercase tracking-tight">
                  {quickViewProduct.name}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px] flex items-center gap-1">
                    <span>{quickViewProduct.rating || '4.9'}</span>
                    <Star className="w-2.5 h-2.5 fill-white text-white" />
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">
                    {quickViewProduct.gsm} · {quickViewProduct.fit}
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2">
                <span className="font-mono font-black text-2xl text-zinc-950">
                  ₹{quickViewProduct.price?.toLocaleString('en-IN')}
                </span>
                {quickViewProduct.originalPrice && (
                  <span className="font-mono text-xs text-zinc-400 line-through">
                    ₹{quickViewProduct.originalPrice?.toLocaleString('en-IN')}
                  </span>
                )}
                {quickViewProduct.discount && (
                  <span className="text-xs font-bold text-emerald-600 font-mono">
                    {quickViewProduct.discount}
                  </span>
                )}
              </div>

              {/* Colors */}
              {colorOptions.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-zinc-700 uppercase tracking-widest">
                      Color: <span className="text-zinc-950">{selectedColor}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {colorOptions.map((clr, idx) => {
                      const isSel = selectedColorIndex === idx || selectedColor === clr.name;
                      return (
                        <button
                          key={`${clr.name}-${idx}`}
                          type="button"
                          onClick={() => handleSelectColor(clr, idx)}
                          className={`flex items-center space-x-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                            isSel
                              ? 'border-zinc-950 bg-zinc-950 text-white shadow-xs'
                              : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-700'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-zinc-300 flex-shrink-0"
                            style={{ backgroundColor: clr.hex || '#111111' }}
                          />
                          <span>{clr.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sizes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-zinc-700 uppercase tracking-widest">Size</span>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-xs text-zinc-500 hover:text-zinc-900 font-sans font-semibold underline transition-colors"
                  >
                    Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.sizes?.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`h-9 px-3 rounded-lg text-xs font-mono font-bold transition-all border ${
                        selectedSize === sz
                          ? 'bg-zinc-950 text-white border-zinc-950'
                          : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-zinc-500 leading-relaxed line-clamp-3 font-sans">
                {quickViewProduct.description}
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-2.5 pt-2 border-t border-zinc-100">
              <div className="flex gap-2">
                <button
                  onClick={handleAdd}
                  className="flex-1 py-3 px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-sans font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
                <button
                  onClick={() => toggleWishlist(quickViewProduct.id)}
                  className={`p-3 rounded-xl border transition-all ${
                    isFavorited
                      ? 'border-red-200 bg-red-50 text-red-500'
                      : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:border-zinc-400'
                  }`}
                  title="Save to Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500' : ''}`} />
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const target = quickViewProduct;
                    setQuickViewProduct(null);
                    openCustomiseModal(target);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-sans font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Customise</span>
                </button>
                <button
                  onClick={handleGoToDetails}
                  className="flex-1 text-center py-2.5 px-3 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-xs font-sans font-bold text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  Full Specs →
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
