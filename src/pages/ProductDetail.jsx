import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { 
  Heart, 
  ShoppingBag, 
  Zap, 
  Ruler, 
  Truck, 
  RotateCcw, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  Star,
  CheckCircle,
  Share2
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
    t, 
    showToast 
  } = useStore();

  if (!selectedProduct) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-4">
        <h2 className="font-display font-bold text-2xl text-white">No Product Selected</h2>
        <button
          onClick={() => navigateTo('shop')}
          className="px-6 py-2.5 bg-[#C6FF00] text-black font-extrabold text-xs uppercase font-mono rounded"
        >
          Browse Shop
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

  // Accordion states
  const [openAccordion, setOpenAccordion] = useState('fabric');

  const isFavorited = isInWishlist(selectedProduct.id);

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode.length === 6 && /^\d+$/.test(pincode)) {
      setDeliveryStatus({
        success: true,
        message: `Express Delivery Available to ${pincode}! Estimated delivery: 2-3 Business Days. Fast Prepaid Express Dispatch.`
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

  const handleBuyNow = () => {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      
      {/* BREADCRUMB */}
      <div className="flex items-center space-x-2 text-xs font-mono text-zinc-500">
        <button onClick={() => navigateTo('home')} className="hover:text-white">Home</button>
        <span>/</span>
        <button onClick={() => navigateTo('shop')} className="hover:text-white">Shop</button>
        <span>/</span>
        <span className="text-zinc-300">{selectedProduct.category}</span>
        <span>/</span>
        <span className="text-[#C6FF00] truncate max-w-xs">{selectedProduct.name}</span>
      </div>

      {/* MAIN PRODUCT ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        
        {/* LEFT: IMAGE GALLERY (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main high-res view */}
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-black/40 border border-[#2B2B2B] shadow-2xl group">
            <img
              src={selectedProduct.images[activeImageIndex] || selectedProduct.images[0]}
              alt={selectedProduct.name}
              className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col space-y-2 z-10">
              <span className="px-3 py-1 text-xs font-mono font-black tracking-wider bg-[#C6FF00] text-black rounded shadow">
                {selectedProduct.gsm}
              </span>
              {selectedProduct.discount && (
                <span className="px-3 py-1 text-xs font-mono font-bold bg-black/80 text-[#C6FF00] border border-[#C6FF00]/40 rounded backdrop-blur-md">
                  {selectedProduct.discount}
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

          {/* Thumbnail reel */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {selectedProduct.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                  activeImageIndex === idx
                    ? 'border-[#C6FF00] scale-95 shadow-lg shadow-[#C6FF00]/20'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`angle ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT: SPECIFICATIONS & PURCHASING (5 COLS) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          
          <div>
            {/* CATEGORY & RATING */}
            <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
              <span className="uppercase tracking-wider">{selectedProduct.category} // {selectedProduct.fit}</span>
              <div className="flex items-center space-x-1 text-[#C6FF00]">
                <Star className="w-3.5 h-3.5 fill-[#C6FF00]" />
                <span className="font-bold">{selectedProduct.rating}</span>
                <span className="text-zinc-500">({selectedProduct.reviewsCount})</span>
              </div>
            </div>

            {/* TITLE */}
            <h1 className="font-display font-black text-2xl sm:text-4xl uppercase tracking-tight text-white leading-tight mb-3">
              {selectedProduct.name}
            </h1>

            {/* PRICING */}
            <div className="flex items-baseline space-x-4 mb-5">
              <span className="text-3xl font-black text-[#C6FF00] font-mono">
                ₹{selectedProduct.price.toLocaleString('en-IN')}
              </span>
              {selectedProduct.originalPrice && (
                <span className="text-base font-mono line-through text-zinc-500">
                  ₹{selectedProduct.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                Inclusive of all taxes
              </span>
            </div>

            {/* DESCRIPTION */}
            <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed mb-6">
              {selectedProduct.description}
            </p>

            {/* COLOR SELECTOR */}
            {selectedProduct.colors && (
              <div className="mb-6">
                <div className="flex items-center justify-between text-xs font-mono mb-2">
                  <span className="text-zinc-400 uppercase">COLOR PALETTE:</span>
                  <span className="font-bold text-white">{selectedColor}</span>
                </div>
                <div className="flex space-x-3">
                  {selectedProduct.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`group flex items-center space-x-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-all ${
                        selectedColor === c.name
                          ? 'border-[#C6FF00] bg-[#1D1D1D] text-white shadow-md'
                          : 'border-zinc-800 bg-[#151515] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full border border-black/40" style={{ backgroundColor: c.hex }} />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SIZE SELECTOR WITH SIZE GUIDE */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-zinc-400 uppercase">SELECT SIZE (OVERSIZED FIT):</span>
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
                    className={`py-3 rounded font-mono font-black text-xs uppercase transition-all ${
                      selectedSize === sz
                        ? 'bg-[#C6FF00] text-black shadow-lg shadow-[#C6FF00]/20 scale-95'
                        : 'bg-[#1D1D1D] text-zinc-300 border border-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* QUANTITY & STOCK STATUS */}
            <div className="flex items-center space-x-4 mb-6">
              <span className="text-xs font-mono text-zinc-400 uppercase">QTY:</span>
              <div className="flex items-center border border-zinc-700 rounded bg-[#1D1D1D]">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-1.5 text-sm text-zinc-300 hover:text-white"
                >
                  -
                </button>
                <span className="px-3 py-1.5 font-mono text-sm font-bold text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3.5 py-1.5 text-sm text-zinc-300 hover:text-white"
                >
                  +
                </button>
              </div>

              <span className="text-xs font-mono text-emerald-400">
                ● In Stock ({selectedProduct.stock || 12} units ready to dispatch)
              </span>
            </div>

            {/* ACTION BUTTONS (ADD TO CART + BUY NOW) */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleAddToCart}
                className="w-full py-4 px-6 rounded bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all transform hover:-translate-y-0.5 shadow-xl shadow-[#C6FF00]/25"
              >
                <ShoppingBag className="w-4 h-4 fill-black/20" />
                <span>Add to Bag • ₹{(selectedProduct.price * quantity).toLocaleString('en-IN')}</span>
              </button>

              <button
                onClick={handleBuyNow}
                className="w-full py-3.5 px-6 rounded bg-[#1D1D1D] hover:bg-[#252525] text-white border border-zinc-700 hover:border-[#C6FF00] font-extrabold text-xs uppercase font-mono tracking-widest flex items-center justify-center space-x-2 transition-colors"
              >
                <Zap className="w-4 h-4 text-[#C6FF00]" />
                <span>Instant Express Checkout</span>
              </button>
            </div>

          </div>

          {/* PINCODE DELIVERY CHECKER */}
          <div className="p-4 rounded-xl bg-[#151515] border border-zinc-800 text-xs font-mono space-y-2 mt-4">
            <div className="flex items-center space-x-2 text-zinc-300 font-bold">
              <Truck className="w-4 h-4 text-[#C6FF00]" />
              <span>CHECK ESTIMATED DELIVERY DATE:</span>
            </div>
            <form onSubmit={handleCheckPincode} className="flex space-x-2">
              <input
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit Pincode (e.g. 400001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="flex-1 bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white text-xs font-mono focus:outline-none focus:border-[#C6FF00]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded transition-colors"
              >
                Check
              </button>
            </form>
            {deliveryStatus && (
              <p className={`text-[11px] pt-1 ${deliveryStatus.success ? 'text-emerald-400' : 'text-red-400'}`}>
                {deliveryStatus.message}
              </p>
            )}
          </div>

          {/* EXPANDABLE ACCORDIONS */}
          <div className="border-t border-zinc-800 divide-y divide-zinc-800 text-xs font-mono pt-4">
            
            {/* Fabric & Care */}
            <div className="py-3">
              <button
                onClick={() => setOpenAccordion(openAccordion === 'fabric' ? '' : 'fabric')}
                className="w-full flex justify-between items-center text-left font-bold text-white uppercase"
              >
                <span>Fabric &amp; Heavyweight Specifications</span>
                {openAccordion === 'fabric' ? <ChevronUp className="w-4 h-4 text-[#C6FF00]" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {openAccordion === 'fabric' && (
                <div className="pt-2 text-zinc-400 space-y-2 font-mono leading-relaxed">
                  <p>• <strong>Weight:</strong> {selectedProduct.gsm} with tight French Terry loopback interior.</p>
                  <p>• <strong>Yarn:</strong> 100% Super-Combed Compact Cotton, double-singed for fuzz-free surface.</p>
                  <p>• <strong>Collar:</strong> 1.25" Heavy 1x1 Ribbed elastane-infused neckline.</p>
                  <p>• <strong>Washing:</strong> Machine wash cold inside-out. Do not iron directly on graphic print.</p>
                </div>
              )}
            </div>

            {/* Shipping & Returns */}
            <div className="py-3">
              <button
                onClick={() => setOpenAccordion(openAccordion === 'shipping' ? '' : 'shipping')}
                className="w-full flex justify-between items-center text-left font-bold text-white uppercase"
              >
                <span>Pan-India Shipping &amp; 7-Day Exchange</span>
                {openAccordion === 'shipping' ? <ChevronUp className="w-4 h-4 text-[#C6FF00]" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {openAccordion === 'shipping' && (
                <div className="pt-2 text-zinc-400 space-y-2 font-mono leading-relaxed">
                  <p>• Free express courier shipping across India on orders above ₹999.</p>
                  <p>• Orders dispatched within 24 hours from Ahmedabad atelier.</p>
                  <p>• Hassle-free 7-day doorstep size exchange or return guarantee.</p>
                </div>
              )}
            </div>

            {/* Streetwear Styling Tips */}
            <div className="py-3">
              <button
                onClick={() => setOpenAccordion(openAccordion === 'styling' ? '' : 'styling')}
                className="w-full flex justify-between items-center text-left font-bold text-white uppercase"
              >
                <span>Streetwear Styling Architecture</span>
                {openAccordion === 'styling' ? <ChevronUp className="w-4 h-4 text-[#C6FF00]" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {openAccordion === 'styling' && (
                <div className="pt-2 text-zinc-400 space-y-2 font-mono leading-relaxed">
                  <p>• Pair with relaxed parachute pants or wide-leg distressed denim.</p>
                  <p>• Layer over a contrasting white thermal long-sleeve for cold nights.</p>
                  <p>• Ground the silhouette with chunky retro runners or skate sneakers.</p>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* RELATED STREETWEAR GRAILS */}
      <div className="pt-12 border-t border-zinc-800">
        <div className="flex justify-between items-center mb-8">
          <div>
            <span className="text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
              COMPLETE THE ROTATION
            </span>
            <h3 className="font-display font-black text-2xl sm:text-3xl text-white uppercase tracking-tight mt-1">
              YOU MIGHT ALSO LIKE
            </h3>
          </div>
          <button 
            onClick={() => navigateTo('shop')}
            className="text-xs font-mono text-[#C6FF00] hover:underline"
          >
            Explore All Drops →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>

    </div>
  );
};
