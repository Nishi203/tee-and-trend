import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Heart, Plus, Check } from 'lucide-react';

export const ProductCard = ({ product }) => {
  const { 
    theme, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    navigateTo 
  } = useStore();

  const [isHovered, setIsHovered] = useState(false);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'L');
  const [justAdded, setJustAdded] = useState(false);

  const isFavorited = isInWishlist(product.id);

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(product, selectedSize, product.colors[0]?.name, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div 
      className="group relative flex flex-col cursor-pointer transition-all"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigateTo('product-detail', product)}
    >
      {/* SEAMLESS LUXURY STREETWEAR IMAGE CANVAS */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#111111]">
        
        {/* Main Image */}
        <img
          src={product.images[0]}
          alt={product.name}
          className={`h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 filter brightness-95 group-hover:brightness-105 ${
            isHovered && product.images[1] ? 'opacity-0' : 'opacity-100'
          }`}
          loading="lazy"
        />

        {/* Secondary Back/Model Angle */}
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt={`${product.name} lookbook angle`}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 ${
              isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            loading="lazy"
          />
        )}

        {/* TOP TECHNICAL DATA STRIP */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10 text-[10px] font-mono">
          <div className="flex items-center space-x-1.5">
            <span className="px-2 py-0.5 bg-black/80 backdrop-blur-md text-[#C6FF00] font-bold border border-white/10 uppercase">
              {product.gsm.split(' ')[0]} GSM
            </span>
            {product.isLimitedEdition && (
              <span className="px-2 py-0.5 bg-[#C6FF00] text-black font-black uppercase">
                VAULT
              </span>
            )}
          </div>

          <button
            onClick={handleWishlist}
            className={`p-1.5 rounded-full transition-all ${
              isFavorited
                ? 'bg-[#C6FF00] text-black shadow-lg shadow-[#C6FF00]/40'
                : 'bg-black/60 hover:bg-black text-white hover:text-[#C6FF00]'
            }`}
            aria-label="Wishlist"
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-black' : ''}`} />
          </button>
        </div>

        {/* QUICK SIZE SELECTOR OVERLAY (APPEARS ON HOVER) */}
        <div className="absolute inset-x-3 bottom-3 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
          <div className="p-2 bg-black/90 backdrop-blur-md border border-white/15 rounded flex items-center justify-between gap-1">
            <div className="flex space-x-1" onClick={(e) => e.stopPropagation()}>
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`w-6 h-6 text-[10px] font-mono font-bold transition-all rounded-sm ${
                    selectedSize === sz
                      ? 'bg-[#C6FF00] text-black font-black'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <button
              onClick={handleQuickAdd}
              disabled={justAdded}
              className={`px-3 py-1 text-[10px] font-mono font-black uppercase tracking-wider rounded-sm transition-all flex items-center space-x-1 ${
                justAdded
                  ? 'bg-emerald-400 text-black'
                  : 'bg-[#C6FF00] hover:bg-white text-black'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>ADDED</span>
                </>
              ) : (
                <>
                  <Plus className="w-3 h-3" />
                  <span>BAG</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* BATCH NUMBER WATERMARK */}
        <div className="absolute bottom-2 left-3 text-[9px] font-mono text-zinc-500 uppercase tracking-widest pointer-events-none group-hover:opacity-0 transition-opacity">
          BATCH // {product.batchNumber || '04.26'}
        </div>

      </div>

      {/* METADATA - EDITORIAL MINIMALISM */}
      <div className="pt-3 pb-1 flex flex-col justify-between">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-bebas text-lg sm:text-xl tracking-wider text-white group-hover:text-[#C6FF00] transition-colors truncate">
            {product.name}
          </h3>
          <span className="font-mono text-sm font-black text-[#C6FF00] flex-shrink-0">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mt-0.5">
          <span className="uppercase tracking-wider">{product.fit}</span>
          {product.originalPrice && (
            <span className="line-through text-zinc-600 text-[10px]">
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>
      </div>

    </div>
  );
};
