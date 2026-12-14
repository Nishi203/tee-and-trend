import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Heart, Star, ShoppingBag, Zap, Check, Eye, Sparkles } from 'lucide-react';

export const ProductCard = ({ product }) => {
  const { 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    navigateTo,
    setIsCheckoutOpen,
    customerUser,
    requireCustomerGoogleAuth,
    setQuickViewProduct,
    openCustomiseModal
  } = useStore();

  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'L');
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [addedAnim, setAddedAnim] = useState(false);

  const colorOptions = Array.isArray(product.colors) && product.colors.length > 0
    ? product.colors
    : [{ name: 'Default', hex: '#111111', image: product.images?.[0] || '/images/tee-f1-beige.jpeg' }];
  const safeColorIdx = Math.min(selectedColorIndex, colorOptions.length - 1);
  const activeColor = colorOptions[safeColorIdx] || colorOptions[0];
  const primaryImage = product.images?.[0] || '/images/tee-f1-beige.jpeg';
  const secondaryImage = product.images?.[1] || primaryImage;
  const colorSlides = colorOptions.map((c, idx) => c.image || product.images?.[idx] || primaryImage);
  const hasMultiColorSwipe = colorOptions.length > 1;

  const isFavorited = isInWishlist(product.id);

  const handleCardClick = () => {
    navigateTo('product-detail', product);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleQuickView = (e) => {
    e.stopPropagation();
    if (setQuickViewProduct) {
      setQuickViewProduct(product);
    } else {
      navigateTo('product-detail', product);
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, selectedSize, activeColor?.name, 1);
    setAddedAnim(true);
    setTimeout(() => setAddedAnim(false), 1200);
  };

  const handleBuyNow = (e) => {
    e.stopPropagation();
    addToCart(product, selectedSize, activeColor?.name, 1);
    
    // Check if customer is logged in
    if (!customerUser) {
      requireCustomerGoogleAuth(() => {
        setIsCheckoutOpen(true);
      });
      return;
    }
    
    setIsCheckoutOpen(true);
  };

  return (
    <div 
      className="bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:border-zinc-400 hover:shadow-xl transition-all duration-300 flex flex-col group cursor-pointer"
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. PRODUCT IMAGE CONTAINER (Aspect Ratio 3:4) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-100">
        
        {/* Swipeable Per-Color Photo Track */}
        {hasMultiColorSwipe ? (
          <div
            className="flex h-full w-full transition-transform duration-300 ease-out"
            style={{ transform: `translateX(-${safeColorIdx * 100}%)` }}
          >
            {colorSlides.map((slideSrc, idx) => (
              <img
                key={idx}
                src={slideSrc}
                alt={`${product.name} - ${colorOptions[idx]?.name || 'Color'}`}
                className="h-full w-full object-cover object-center flex-shrink-0 transition-transform duration-500 ease-out group-hover:scale-105"
                onError={(e) => { e.target.src = primaryImage; }}
                loading="lazy"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Main Photo */}
            <img
              src={colorSlides[0] || primaryImage}
              alt={product.name}
              className={`h-full w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-105 ${
                isHovered && product.images?.length > 1 ? 'opacity-0' : 'opacity-100'
              }`}
              onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
              loading="lazy"
            />

            {/* Secondary Angle / Back-Print on Hover */}
            {product.images?.length > 1 && (
              <img
                src={secondaryImage}
                alt={`${product.name} alternate angle`}
                className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-105 ${
                  isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onError={(e) => { e.target.src = primaryImage; }}
                loading="lazy"
              />
            )}
          </>
        )}

        {/* Top Badges Overlay */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between z-10 pointer-events-none">
          <div className="flex flex-col gap-1 items-start pointer-events-auto">
            {product.discount && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-mono font-bold text-[10px] tracking-wider shadow-sm">
                {product.discount}
              </span>
            )}
            {product.isBestSeller && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-950 text-white font-bold text-[9px] uppercase tracking-widest shadow-sm border border-zinc-800">
                BESTSELLER
              </span>
            )}
            {product.isNewDrop && !product.isBestSeller && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-950 text-emerald-400 font-mono font-bold text-[9px] uppercase tracking-widest shadow-sm border border-zinc-800">
                NEW DROP
              </span>
            )}
          </div>

          <div className="flex items-center space-x-1.5 pointer-events-auto">
            {/* Quick View Eye Button */}
            <button
              onClick={handleQuickView}
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-zinc-700 hover:text-black flex items-center justify-center transition-all shadow-sm opacity-0 group-hover:opacity-100"
              title="Quick View"
              aria-label="Quick View"
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* Wishlist Heart */}
            <button
              onClick={handleWishlist}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm ${
                isFavorited
                  ? 'bg-red-50 text-red-500 border border-red-200'
                  : 'bg-white/90 hover:bg-white text-zinc-500 hover:text-red-500'
              }`}
              aria-label="Save to Wishlist"
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Fabric & Silhouette Tag */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center space-x-1 pointer-events-none">
          <span className="px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-white font-mono text-[10px] font-semibold tracking-wider">
            {product.gsm ? product.gsm.split(' ')[0] + ' ' + product.gsm.split(' ')[1] : '240 GSM'}
          </span>
          <span className="px-1.5 py-0.5 rounded-md bg-white/90 backdrop-blur-md text-zinc-900 font-mono text-[9px] font-bold uppercase tracking-wider">
            {product.fit || 'Oversized Fit'}
          </span>
        </div>

      </div>

      {/* 2. PRODUCT DETAILS & ACTIONS */}
      <div className="p-4 flex flex-col flex-grow justify-between bg-white space-y-3">
        
        <div>
          {/* Category & Verified Garment Tag */}
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-mono uppercase tracking-wider mb-1.5">
            <span className="font-semibold text-zinc-600 truncate">{product.category}</span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex-shrink-0">
              {product.gsm ? product.gsm.split(' ')[0] + ' ' + product.gsm.split(' ')[1] : '240 GSM'}
            </span>
          </div>

          {/* Product Title - Fixed 40px Height for Strict Alignment */}
          <h3 className="font-bold text-sm text-zinc-950 group-hover:text-zinc-700 transition-colors line-clamp-2 leading-snug h-10">
            {product.name}
          </h3>

          {/* Pricing Row - Fixed 28px Height for Strict Alignment */}
          <div className="mt-2 flex items-baseline space-x-2 h-7">
            <span className="text-lg font-black text-zinc-950 font-mono">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-zinc-400 line-through font-mono">
                ₹{Number(product.originalPrice).toLocaleString('en-IN')}
              </span>
            )}
            {product.discount && (
              <span className="text-[11px] font-bold text-emerald-600 font-mono">
                {product.discount}
              </span>
            )}
          </div>
        </div>

        {/* Color Swatch Selector (Click Icon to Swipe Photo) */}
        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {colorOptions.map((clr, idx) => {
              const isSelected = idx === safeColorIdx;
              return (
                <button
                  key={`${clr.name}-${idx}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedColorIndex(idx);
                  }}
                  title={clr.name}
                  aria-label={`Select color ${clr.name}`}
                  className={`w-5 h-5 rounded-full border transition-all flex-shrink-0 ${
                    isSelected
                      ? 'border-zinc-950 ring-2 ring-offset-1 ring-zinc-950 scale-110'
                      : 'border-zinc-300 hover:scale-110 opacity-85 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: clr.hex || '#111111' }}
                />
              );
            })}
          </div>
          <span className="text-[10px] font-mono text-zinc-500 truncate max-w-[100px]">
            {activeColor?.name}
          </span>
        </div>

        {/* Quick Size Selection Bar */}
        <div className="pt-2 border-t border-zinc-100">
          <div className="flex items-center justify-between mb-1.5 text-[10px] text-zinc-400 font-mono uppercase">
            <span>Select Size:</span>
            <span className="text-zinc-700 font-bold font-mono">{selectedSize}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {(product.sizes || ['S', 'M', 'L', 'XL', 'XXL']).map((sz) => (
              <button
                key={sz}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSize(sz);
                }}
                className={`flex-1 py-1 text-[11px] font-mono font-bold rounded-lg border transition-all ${
                  selectedSize === sz
                    ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
                    : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons: Add to Bag & Buy Now */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleAddToCart}
            className={`py-2 px-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all border ${
              addedAnim
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border-zinc-200'
            }`}
          >
            {addedAnim ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add Bag</span>
              </>
            )}
          </button>

          <button
            onClick={handleBuyNow}
            className="py-2 px-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1 transition-all shadow-xs"
          >
            <Zap className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
            <span>Buy Now</span>
          </button>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            openCustomiseModal(product);
          }}
          className="w-full py-1.5 px-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all"
        >
          <Sparkles className="w-3 h-3 text-emerald-600" />
          <span>Customise This Drop</span>
        </button>

      </div>
    </div>
  );
};
