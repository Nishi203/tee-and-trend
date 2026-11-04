import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { 
  Heart, 
  ShoppingBag, 
  Zap, 
  Ruler, 
  Truck, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  Star,
  Check,
  Share2,
  ArrowRight
} from 'lucide-react';

export const ProductDetail = () => {
  const { 
    selectedProduct, 
    products, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    setIsSizeGuideOpen, 
    setIsCheckoutOpen,
    navigateTo, 
    theme, 
    showToast 
  } = useStore();

  if (!selectedProduct) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-4">
        <h2 className="font-bebas text-3xl text-white">NO PIECE SELECTED</h2>
        <button
          onClick={() => navigateTo('shop')}
          className="px-6 py-2.5 bg-[#C6FF00] text-black font-mono font-black text-xs uppercase"
        >
          Explore Shop
        </button>
      </div>
    );
  }

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(selectedProduct.sizes[0] || 'L');
  const [selectedColor, setSelectedColor] = useState(selectedProduct.colors[0]?.name || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState(null);
  const [openAccordion, setOpenAccordion] = useState('fabric');

  const isFavorited = isInWishlist(selectedProduct.id);

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode.length === 6 && /^\d+$/.test(pincode)) {
      setDeliveryStatus({
        success: true,
        message: `Express Dispatch to ${pincode} available! Estimated delivery: 2-3 Business Days via BlueDart.`
      });
    } else {
      setDeliveryStatus({
        success: false,
        message: "Please enter a valid 6-digit Indian Postal Pincode."
      });
    }
  };

  const handleAddToCart = () => {
    addToCart(selectedProduct, selectedSize, selectedColor, quantity);
  };

  const handleInstantBuy = () => {
    addToCart(selectedProduct, selectedSize, selectedColor, quantity);
    setIsCheckoutOpen(true);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast("Product link copied to clipboard!", "success");
  };

  const relatedProducts = products
    .filter(p => p.id !== selectedProduct.id && p.category === selectedProduct.category)
    .concat(products.filter(p => p.id !== selectedProduct.id))
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-20">
      
      {/* BREADCRUMB STRIP */}
      <div className="flex items-center space-x-2 text-xs font-mono text-zinc-500 uppercase tracking-widest">
        <button onClick={() => navigateTo('home')} className="hover:text-white">ATELIER</button>
        <span>/</span>
        <button onClick={() => navigateTo('shop')} className="hover:text-white">ARCHIVE</button>
        <span>/</span>
        <span className="text-zinc-400">{selectedProduct.category}</span>
        <span>/</span>
        <span className="text-[#C6FF00] truncate max-w-xs">{selectedProduct.name}</span>
      </div>

      {/* SPLIT SCREEN LUXURY STREETWEAR LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        
        {/* LEFT COLUMN: LARGE EDITORIAL IMAGE GALLERY (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Main Visual */}
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#111111] border border-white/10 group">
            <img
              src={selectedProduct.images[activeImageIndex] || selectedProduct.images[0]}
              alt={selectedProduct.name}
              className="w-full h-full object-cover object-center transition-all duration-700 group-hover:scale-105"
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col space-y-2 z-10">
              <span className="px-3 py-1 text-xs font-mono font-black tracking-widest bg-[#C6FF00] text-black uppercase">
                {selectedProduct.gsm}
              </span>
              {selectedProduct.isLimitedEdition && (
                <span className="px-3 py-1 text-xs font-mono font-black tracking-widest bg-black text-[#C6FF00] border border-[#C6FF00]/40 uppercase">
                  LIMITED VAULT
                </span>
              )}
            </div>

            <button
              onClick={() => toggleWishlist(selectedProduct.id)}
              className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md transition-all z-10 ${
                isFavorited
                  ? 'bg-[#C6FF00] text-black shadow-lg shadow-[#C6FF00]/40'
                  : 'bg-black/60 hover:bg-black text-white hover:text-[#C6FF00]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-black' : ''}`} />
            </button>
          </div>

          {/* Thumbnails Strip */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {selectedProduct.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative aspect-[3/4] overflow-hidden border transition-all ${
                  activeImageIndex === idx
                    ? 'border-[#C6FF00] opacity-100'
                    : 'border-white/10 opacity-50 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`angle ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

        </div>

        {/* RIGHT COLUMN: FLOATING PURCHASE TERMINAL (5 COLS - STICKY) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-8">
          
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
              <span className="uppercase tracking-widest text-[#C6FF00] font-bold">
                BATCH // {selectedProduct.batchNumber || "04.26"}
              </span>
              <div className="flex items-center space-x-1 text-[#C6FF00]">
                <Star className="w-3.5 h-3.5 fill-[#C6FF00]" />
                <span className="font-bold">{selectedProduct.rating}</span>
                <span className="text-zinc-500">({selectedProduct.reviewsCount})</span>
              </div>
            </div>

            <h1 className="font-bebas text-4xl sm:text-6xl text-white tracking-wider uppercase leading-none mb-3">
              {selectedProduct.name}
            </h1>

            <div className="flex items-baseline space-x-4 mb-4">
              <span className="font-mono text-3xl font-black text-[#C6FF00]">
                ₹{selectedProduct.price.toLocaleString('en-IN')}
              </span>
              {selectedProduct.originalPrice && (
                <span className="font-mono text-base line-through text-zinc-500">
                  ₹{selectedProduct.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              {selectedProduct.discount && (
                <span className="text-xs font-mono bg-white text-black px-2 py-0.5 font-bold uppercase">
                  {selectedProduct.discount}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm font-mono text-zinc-300 leading-relaxed mb-6">
              {selectedProduct.description}
            </p>

            {/* COLOR PALETTE */}
            {selectedProduct.colors && (
              <div className="mb-6 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-500 uppercase tracking-wider">COLOR:</span>
                  <span className="font-bold text-white uppercase">{selectedColor}</span>
                </div>
                <div className="flex space-x-2">
                  {selectedProduct.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`flex items-center space-x-2 px-3 py-1.5 border text-xs font-mono uppercase tracking-wider transition-all ${
                        selectedColor === c.name
                          ? 'border-[#C6FF00] bg-white/10 text-white font-bold'
                          : 'border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full border border-black" style={{ backgroundColor: c.hex }} />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SIZE SELECTOR WITH SIZE GUIDE */}
            <div className="mb-6 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500 uppercase tracking-wider">SELECT SIZE:</span>
                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-[#C6FF00] hover:underline flex items-center space-x-1"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Measurements</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {selectedProduct.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`py-3 font-mono font-black text-xs uppercase transition-all ${
                      selectedSize === sz
                        ? 'bg-[#C6FF00] text-black shadow-lg shadow-[#C6FF00]/25'
                        : 'bg-white/5 border border-white/15 text-zinc-300 hover:text-white hover:border-white/40'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* QUANTITY & STOCK STATUS */}
            <div className="flex items-center space-x-4 mb-6">
              <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">QTY:</span>
              <div className="flex items-center border border-white/20 bg-black">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-1 text-sm text-zinc-300 hover:text-white font-mono"
                >
                  -
                </button>
                <span className="px-3.5 py-1 font-mono text-sm font-bold text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3.5 py-1 text-sm text-zinc-300 hover:text-white font-mono"
                >
                  +
                </button>
              </div>
              <span className="text-xs font-mono text-[#C6FF00]">
                ● In Stock ({selectedProduct.stock || 15} units ready to ship)
              </span>
            </div>

            {/* ACTIONS */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleAddToCart}
                className="w-full py-4 bg-[#C6FF00] hover:bg-white text-black font-mono font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center space-x-2 shadow-xl shadow-[#C6FF00]/20"
              >
                <ShoppingBag className="w-4 h-4 fill-black" />
                <span>ADD TO BAG • ₹{(selectedProduct.price * quantity).toLocaleString('en-IN')}</span>
              </button>

              <button
                onClick={handleInstantBuy}
                className="w-full py-3.5 bg-white/5 hover:bg-white/10 text-white border border-white/20 hover:border-[#C6FF00] font-mono font-bold text-xs uppercase tracking-[0.2em] transition-colors flex items-center justify-center space-x-2"
              >
                <Zap className="w-4 h-4 text-[#C6FF00]" />
                <span>INSTANT EXPRESS CHECKOUT</span>
              </button>
            </div>

          </div>

          {/* PINCODE EXPRESS DISPATCH CHECKER */}
          <div className="p-4 border border-white/10 bg-[#111111] space-y-2 text-xs font-mono">
            <div className="flex items-center space-x-2 text-zinc-300 font-bold uppercase text-[11px]">
              <Truck className="w-4 h-4 text-[#C6FF00]" />
              <span>CHECK PINCODE DELIVERY DATE:</span>
            </div>
            <form onSubmit={handleCheckPincode} className="flex space-x-2">
              <input
                type="text"
                maxLength={6}
                placeholder="6-DIGIT PINCODE (e.g. 400001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="flex-1 bg-black border border-white/20 px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-[#C6FF00]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-white text-black hover:bg-[#C6FF00] font-bold text-xs font-mono uppercase transition-colors"
              >
                CHECK
              </button>
            </form>
            {deliveryStatus && (
              <p className={`text-[11px] pt-1 ${deliveryStatus.success ? 'text-[#C6FF00]' : 'text-red-400'}`}>
                {deliveryStatus.message}
              </p>
            )}
          </div>

          {/* ACCORDIONS */}
          <div className="border-t border-white/10 divide-y divide-white/10 text-xs font-mono pt-2">
            
            <div className="py-3">
              <button
                onClick={() => setOpenAccordion(openAccordion === 'fabric' ? '' : 'fabric')}
                className="w-full flex justify-between items-center text-left font-bold text-white uppercase tracking-wider"
              >
                <span>Textile &amp; GSM Specifications</span>
                {openAccordion === 'fabric' ? <ChevronUp className="w-4 h-4 text-[#C6FF00]" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {openAccordion === 'fabric' && (
                <div className="pt-2 text-zinc-400 space-y-2 font-mono leading-relaxed text-[11px]">
                  <p>• <strong>Weight:</strong> {selectedProduct.gsm} with tight French Terry loopback interior.</p>
                  <p>• <strong>Yarn:</strong> 100% Super-Combed Compact Cotton, double-singed for fuzz-free surface.</p>
                  <p>• <strong>Collar:</strong> 1.25" Heavy 1x1 Ribbed elastane-infused neckline.</p>
                  <p>• <strong>Washing:</strong> Machine wash cold inside-out. Do not iron directly on graphics.</p>
                </div>
              )}
            </div>

            <div className="py-3">
              <button
                onClick={() => setOpenAccordion(openAccordion === 'shipping' ? '' : 'shipping')}
                className="w-full flex justify-between items-center text-left font-bold text-white uppercase tracking-wider"
              >
                <span>Express Shipping &amp; 7-Day Exchange</span>
                {openAccordion === 'shipping' ? <ChevronUp className="w-4 h-4 text-[#C6FF00]" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {openAccordion === 'shipping' && (
                <div className="pt-2 text-zinc-400 space-y-2 font-mono leading-relaxed text-[11px]">
                  <p>• Free express courier shipping across India on orders above ₹999.</p>
                  <p>• Dispatched within 24 hours from Ahmedabad atelier.</p>
                  <p>• Hassle-free 7-day doorstep size exchange guarantee.</p>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* RELATED PIECES */}
      <div className="pt-16 border-t border-white/10">
        <div className="flex justify-between items-end mb-8">
          <div>
            <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-black">
              [ COMPLETE THE STREETWEAR ROTATION ]
            </span>
            <h3 className="font-bebas text-3xl sm:text-5xl text-white tracking-wider uppercase leading-none mt-1">
              YOU MIGHT ALSO LIKE
            </h3>
          </div>
          <button 
            onClick={() => navigateTo('shop')}
            className="text-xs font-mono text-[#C6FF00] hover:underline uppercase tracking-wider"
          >
            VIEW ALL GRAILS →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>

    </div>
  );
};
