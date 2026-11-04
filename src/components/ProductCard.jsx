import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Heart, Eye, ShoppingBag, Check } from 'lucide-react';

export const ProductCard = ({ product }) => {
  const { 
    theme, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    navigateTo, 
    setQuickViewProduct 
  } = useStore();

  const [isHovered, setIsHovered] = useState(false);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'L');
  const [justAdded, setJustAdded] = useState(false);

  const isFavorited = isInWishlist(product.id);

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(product, selectedSize, product.colors[0]?.name, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleQuickView = (e) => {
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  return (
    <div 
      className={`group relative flex flex-col rounded-lg overflow-hidden transition-all duration-300 ${
        theme === 'dark'
          ? 'bg-[#1D1D1D] border border-[#272727] hover:border-[#383838] hover:shadow-2xl hover:shadow-black/70'
          : 'bg-white border border-[#E5E5DF] hover:border-zinc-400 hover:shadow-xl hover:shadow-zinc-300/40'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigateTo('product-detail', product)}
    >
      {/* IMAGE CONTAINER WITH HOVER FLIP */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-black/10 cursor-pointer">
        {/* Main Image */}
        <img
          src={product.images[0]}
          alt={product.name}
          className={`h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 ${
            isHovered && product.images[1] ? 'opacity-0' : 'opacity-100'
          }`}
          loading="lazy"
        />

        {/* Secondary Angle / Back Image */}
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt={`${product.name} alternate view`}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 ${
              isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            loading="lazy"
          />
        )}

        {/* TOP BADGES */}
        <div className="absolute top-3 left-3 flex flex-col space-y-1.5 z-10">
          {product.isLimitedEdition && (
            <span className="px-2 py-0.5 text-[10px] font-mono font-black tracking-wider bg-[#C6FF00] text-black rounded-sm shadow-md">
              LIMITED VAULT
            </span>
          )}
          {product.discount && (
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider bg-black/80 text-[#C6FF00] backdrop-blur-sm border border-[#C6FF00]/40 rounded-sm">
              {product.discount}
            </span>
          )}
        </div>

        {/* TOP RIGHT: WISHLIST TOGGLE */}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all z-10 ${
            isFavorited
              ? 'bg-[#C6FF00] text-black shadow-lg shadow-[#C6FF00]/40'
              : 'bg-black/60 hover:bg-black text-white hover:text-[#C6FF00] backdrop-blur-md'
          }`}
          aria-label="Save to Wishlist"
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-black' : ''}`} />
        </button>

        {/* QUICK VIEW HOVER PILL */}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
          <button
            onClick={handleQuickView}
            className="w-full py-2 px-3 rounded bg-black/85 hover:bg-black text-white hover:text-[#C6FF00] backdrop-blur-md text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 border border-white/10 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick Look</span>
          </button>
        </div>

        {/* LOW STOCK BADGE */}
        {product.stock && product.stock <= 10 && (
          <div className="absolute bottom-2 left-3 z-10">
            <span className="text-[9px] font-mono text-red-400 bg-red-950/80 px-1.5 py-0.5 rounded border border-red-500/40">
              Only {product.stock} left in batch
            </span>
          </div>
        )}
      </div>

      {/* CONTENT INFO */}
      <div className="p-4 flex flex-col flex-grow justify-between">
        <div>
          {/* CATEGORY & GSM */}
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A1A1] mb-1">
            <span>{product.category}</span>
            <span className="text-[#C6FF00] font-semibold">{product.gsm.split(' ')[0]} GSM</span>
          </div>

          {/* PRODUCT NAME */}
          <h3 className={`font-display font-bold text-sm tracking-tight line-clamp-1 group-hover:text-[#C6FF00] transition-colors ${
            theme === 'dark' ? 'text-[#F5F5F5]' : 'text-[#111111]'
          }`}>
            {product.name}
          </h3>

          {/* FIT SPEC */}
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium mt-0.5">
            {product.fit}
          </p>
        </div>

        {/* SIZES BAR & PRICING */}
        <div className="mt-4 pt-3 border-t border-zinc-800/50 dark:border-zinc-800/80">
          
          {/* SIZES CHIPS */}
          <div className="flex items-center space-x-1 mb-2.5 overflow-x-auto py-0.5 scrollbar-none" onClick={(e) => e.stopPropagation()}>
            <span className="text-[10px] font-mono text-zinc-500 uppercase mr-1">Size:</span>
            {product.sizes.map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(sz)}
                className={`px-1.5 py-0.5 text-[10px] font-mono rounded transition-colors ${
                  selectedSize === sz
                    ? 'bg-[#C6FF00] text-black font-extrabold'
                    : theme === 'dark'
                      ? 'bg-[#151515] text-zinc-400 hover:text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:text-black'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          {/* PRICE & QUICK ADD BUTTON */}
          <div className="flex items-center justify-between">
            <div className="flex items-baseline space-x-2">
              <span className={`text-base font-extrabold tracking-tight ${
                theme === 'dark' ? 'text-white' : 'text-black'
              }`}>
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <span className="text-xs font-mono line-through text-zinc-500">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <button
              onClick={handleQuickAdd}
              disabled={justAdded}
              className={`p-2 rounded transition-all flex items-center justify-center ${
                justAdded
                  ? 'bg-emerald-500 text-black scale-95'
                  : 'bg-[#C6FF00] hover:bg-[#b5e800] text-black hover:scale-105 active:scale-95'
              }`}
              title="Add selected size to bag"
            >
              {justAdded ? (
                <Check className="w-4 h-4" />
              ) : (
                <ShoppingBag className="w-4 h-4 fill-black/20" />
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
