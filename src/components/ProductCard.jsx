import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Heart, Star, ShoppingCart, Zap, Check, ShieldCheck } from 'lucide-react';

export const ProductCard = ({ product }) => {
  const { 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    navigateTo,
    setIsCheckoutOpen,
    customerUser,
    setIsGoogleLoginModalOpen,
    requireCustomerGoogleAuth
  } = useStore();

  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'L');
  const [isHovered, setIsHovered] = useState(false);
  const [addedAnim, setAddedAnim] = useState(false);

  const isFavorited = isInWishlist(product.id);

  const handleCardClick = () => {
    navigateTo('product-detail', product);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, selectedSize, product.colors?.[0]?.name, 1);
    setAddedAnim(true);
    setTimeout(() => setAddedAnim(false), 1200);
  };

  const handleBuyNow = (e) => {
    e.stopPropagation();
    addToCart(product, selectedSize, product.colors?.[0]?.name, 1);
    
    // Check if customer is logged into Google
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
      className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group cursor-pointer"
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* PRODUCT IMAGE CONTAINER */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-100">
        
        {/* Main Photo */}
        <img
          src={product.images[0]}
          alt={product.name}
          className={`h-full w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-105 ${
            isHovered && product.images[1] ? 'opacity-0' : 'opacity-100'
          }`}
          loading="lazy"
        />

        {/* Secondary Angle on Hover */}
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt={`${product.name} alternate angle`}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-105 ${
              isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            loading="lazy"
          />
        )}

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10">
          <div className="flex flex-col gap-1 items-start">
            {product.discount && (
              <span className="px-2 py-0.5 rounded-md bg-green-600 text-white font-extrabold text-[10px] tracking-wide shadow-sm">
                {product.discount}
              </span>
            )}
            {product.isBestSeller && (
              <span className="px-2 py-0.5 rounded-md bg-amber-500 text-white font-bold text-[9px] uppercase tracking-wider shadow-sm">
                Bestseller
              </span>
            )}
          </div>

          <button
            onClick={handleWishlist}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm ${
              isFavorited
                ? 'bg-red-50 text-red-500 border border-red-200'
                : 'bg-white/90 hover:bg-white text-gray-400 hover:text-red-500'
            }`}
            aria-label="Save to Wishlist"
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>

        {/* Assured / GSM tag in bottom corner of image */}
        <div className="absolute bottom-2 left-2 z-10 flex items-center space-x-1">
          <span className="px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-sm text-white text-[10px] font-medium">
            {product.gsm?.split(' ')[0] || '240'} GSM
          </span>
          <span className="px-1.5 py-0.5 rounded bg-blue-600/90 backdrop-blur-sm text-white text-[10px] font-bold">
            ✦ Plus Assured
          </span>
        </div>

      </div>

      {/* DETAILS CONTENT */}
      <div className="p-3.5 flex flex-col flex-grow justify-between bg-white">
        
        <div>
          {/* Brand header */}
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider mb-1">
            <span>TEE AND TREND</span>
            
            {/* Flipkart-style Green Rating Badge */}
            <div className="flex items-center space-x-1 bg-green-700 text-white px-1.5 py-0.5 rounded text-[10px] font-bold">
              <span>{product.rating || '4.8'}</span>
              <Star className="w-2.5 h-2.5 fill-white text-white" />
            </div>
          </div>

          {/* Product Title */}
          <h3 className="text-xs sm:text-sm font-semibold text-gray-900 group-hover:text-blue-600 line-clamp-2 leading-snug mb-2 transition-colors">
            {product.name}
          </h3>

          {/* Price & Discount Row (Flipkart / Amazon Style) */}
          <div className="flex items-baseline space-x-2 mb-2.5">
            <span className="text-base sm:text-lg font-black text-gray-900">
              ₹{product.price}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">
                ₹{product.originalPrice}
              </span>
            )}
            {product.discount && (
              <span className="text-xs font-bold text-green-600">
                ({product.discount})
              </span>
            )}
          </div>

          {/* Sizes Chips */}
          <div className="flex items-center space-x-1 mb-3" onClick={(e) => e.stopPropagation()}>
            <span className="text-[10px] text-gray-400 font-semibold mr-1">Size:</span>
            {product.sizes?.slice(0, 5).map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(sz)}
                className={`w-6 h-6 rounded text-[10px] font-bold transition-all border ${
                  selectedSize === sz
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-blue-400'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Free Delivery & Assured notice */}
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500 mb-2.5">
          <span className="text-green-700 font-semibold">Free Delivery</span>
          <span>7-Day Size Exchange</span>
        </div>

        {/* Action Buttons: Add to Bag & Buy Now */}
        <div className="grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={handleAddToCart}
            className={`py-2 px-2 rounded-lg font-bold text-xs flex items-center justify-center space-x-1 border transition-all ${
              addedAnim
                ? 'bg-green-50 border-green-500 text-green-700'
                : 'bg-white border-gray-300 hover:border-blue-600 text-gray-800 hover:text-blue-600'
            }`}
            title="Add to Shopping Cart"
          >
            {addedAnim ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-600" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Add to Cart</span>
              </>
            )}
          </button>

          <button
            onClick={handleBuyNow}
            className="py-2 px-2 rounded-lg font-bold text-xs bg-[#FB641B] hover:bg-[#F4511E] text-white shadow-sm hover:shadow transition-all flex items-center justify-center space-x-1"
            title="Direct Purchase"
          >
            <Zap className="w-3.5 h-3.5 fill-white" />
            <span>Buy Now</span>
          </button>
        </div>

      </div>
    </div>
  );
};
