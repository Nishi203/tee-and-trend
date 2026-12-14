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
  Star,
  Check,
  Share2,
  ChevronRight,
  RotateCcw,
  Tag,
  CreditCard,
  QrCode,
  MapPin,
  Layers,
  Sparkles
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
    customerUser,
    requireCustomerGoogleAuth,
    navigateTo, 
    openCustomiseModal,
    showToast 
  } = useStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('L');
  const [selectedColor, setSelectedColor] = useState('Standard');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('380054');
  const [pincodeChecked, setPincodeChecked] = useState(true);
  const [pincodeMessage, setPincodeMessage] = useState('Guaranteed 24h-48h Express Delivery to 380054 (Ahmedabad Atelier)');
  const [activeTab, setActiveTab] = useState('specs'); // 'specs' | 'care' | 'shipping'

  React.useEffect(() => {
    if (selectedProduct) {
      setActiveImageIndex(0);
      setSelectedSize(selectedProduct.sizes?.[0] || 'L');
      setSelectedColor(selectedProduct.colors?.[0]?.name || 'Standard');
      setQuantity(1);
    }
  }, [selectedProduct]);

  if (!selectedProduct) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-4">
        <h2 className="text-2xl font-bold text-zinc-950 font-display">No Silhouette Selected</h2>
        <p className="text-xs text-zinc-500">Please choose a piece from our catalog to view specifications.</p>
        <button
          onClick={() => navigateTo('shop')}
          className="px-6 py-2.5 bg-zinc-950 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm"
        >
          Explore Atelier Drops
        </button>
      </div>
    );
  }

  const isFavorited = isInWishlist(selectedProduct.id);
  const colorOptions = Array.isArray(selectedProduct.colors) && selectedProduct.colors.length > 0
    ? selectedProduct.colors
    : [];
  const productGalleryImages = colorOptions.some(c => c.image)
    ? Array.from(new Set([
        ...colorOptions.map(c => c.image).filter(Boolean),
        ...(selectedProduct.images || [])
      ]))
    : (selectedProduct.images && selectedProduct.images.length > 0 ? selectedProduct.images : ['/images/tee-f1-beige.jpeg']);

  const handleSelectColorSwatch = (clr, idx) => {
    setSelectedColor(clr.name);
    if (clr.image) {
      const targetIdx = productGalleryImages.indexOf(clr.image);
      setActiveImageIndex(targetIdx >= 0 ? targetIdx : Math.min(idx, productGalleryImages.length - 1));
    } else if (idx < productGalleryImages.length) {
      setActiveImageIndex(idx);
    }
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode.length === 6 && /^\d+$/.test(pincode)) {
      setPincodeChecked(true);
      setPincodeMessage(`Express Delivery serviceable to ${pincode} via BlueDart / Delhivery Air.`);
      showToast(`Pincode ${pincode} is serviceable for 48h delivery!`, 'success');
    } else {
      setPincodeChecked(false);
      setPincodeMessage('Please enter a valid 6-digit Indian Postal Pincode.');
    }
  };

  const handleAddToCart = () => {
    addToCart(selectedProduct, selectedSize, selectedColor, quantity);
  };

  const handleInstantBuy = () => {
    addToCart(selectedProduct, selectedSize, selectedColor, quantity);
    
    // Check Customer Google Auth
    if (!customerUser) {
      requireCustomerGoogleAuth(() => {
        setIsCheckoutOpen(true);
      });
      return;
    }
    
    setIsCheckoutOpen(true);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Product link copied to clipboard!', 'success');
  };

  const relatedProducts = products
    .filter(p => p.id !== selectedProduct.id && p.category === selectedProduct.category)
    .slice(0, 4);

  return (
    <div className="bg-white min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        
        {/* BREADCRUMB STRIP */}
        <div className="text-xs text-zinc-500 flex items-center space-x-2 font-mono">
          <button onClick={() => navigateTo('home')} className="hover:text-black transition-colors">Home</button>
          <ChevronRight className="w-3 h-3 text-zinc-400" />
          <button onClick={() => navigateTo('shop')} className="hover:text-black transition-colors">Streetwear</button>
          <ChevronRight className="w-3 h-3 text-zinc-400" />
          <span className="text-zinc-500 uppercase">{selectedProduct.category}</span>
          <ChevronRight className="w-3 h-3 text-zinc-400" />
          <span className="text-zinc-950 font-bold truncate max-w-xs">{selectedProduct.name}</span>
        </div>

        {/* MAIN PRODUCT DETAIL GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT: GALLERY (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            
            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto scrollbar-none">
              {productGalleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveImageIndex(idx);
                    const matchedClr = colorOptions.find(c => c.image === img);
                    if (matchedClr) setSelectedColor(matchedClr.name);
                  }}
                  className={`w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 bg-zinc-100 ${
                    activeImageIndex === idx ? 'border-zinc-950 shadow-md ring-2 ring-zinc-200' : 'border-zinc-200 hover:border-zinc-400 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Angle ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Main High-Res Swipeable Preview */}
            <div className="flex-1">
              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-zinc-100 border border-zinc-200 shadow-md group">
                <div
                  className="flex h-full w-full transition-transform duration-300 ease-out"
                  style={{ transform: `translateX(-${Math.min(activeImageIndex, productGalleryImages.length - 1) * 100}%)` }}
                >
                  {productGalleryImages.map((imgSrc, idx) => (
                    <img
                      key={idx}
                      src={imgSrc}
                      alt={`${selectedProduct.name} ${idx + 1}`}
                      className="w-full h-full object-cover object-center flex-shrink-0 transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
                    />
                  ))}
                </div>

                {/* Top Badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
                  <div className="flex flex-col gap-1.5 pointer-events-auto">
                    {selectedProduct.discount && (
                      <span className="px-2.5 py-1 rounded-md bg-emerald-600 text-white font-mono font-bold text-xs tracking-wider shadow-sm">
                        {selectedProduct.discount}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-md bg-zinc-950 text-white font-mono text-[10px] font-bold tracking-widest uppercase shadow-sm">
                      {selectedProduct.gsm || '240 GSM'}
                    </span>
                  </div>

                  <button
                    onClick={() => toggleWishlist(selectedProduct.id)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md pointer-events-auto ${
                      isFavorited
                        ? 'bg-red-50 text-red-500 border border-red-200'
                        : 'bg-white/90 hover:bg-white text-zinc-600 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT: BUY BOX & SPECS (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div>
              {/* Category & Rating */}
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                <span>{selectedProduct.category}</span>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1 text-zinc-900 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{selectedProduct.rating || '4.9'}</span>
                  </div>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono text-[10px] font-bold">
                    {selectedProduct.gsm ? selectedProduct.gsm.split(' ')[0] + ' ' + selectedProduct.gsm.split(' ')[1] : '240 GSM'} Heavyweight
                  </span>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-zinc-950 font-display leading-snug">
                {selectedProduct.name}
              </h1>

              {/* Tagline / Subtitle */}
              <div className="mt-2 flex items-center space-x-2 text-xs font-mono text-zinc-500">
                <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 font-bold">
                  {selectedProduct.fit || 'Oversized Fit'}
                </span>
                <span>•</span>
                <span>Atelier Drop 01</span>
                <span>•</span>
                <span className="text-emerald-600 font-bold">In Stock ({selectedProduct.stock ?? 25} Units)</span>
              </div>

              {/* Pricing */}
              <div className="mt-4 flex items-baseline space-x-3 pb-5 border-b border-zinc-200">
                <span className="text-3xl font-black text-zinc-950 font-mono">
                  ₹{Number(selectedProduct.price).toLocaleString('en-IN')}
                </span>
                {selectedProduct.originalPrice && (
                  <span className="text-base text-zinc-400 line-through font-mono">
                    ₹{Number(selectedProduct.originalPrice).toLocaleString('en-IN')}
                  </span>
                )}
                {selectedProduct.discount && (
                  <span className="text-sm font-bold text-emerald-600 font-mono bg-emerald-50 px-2 py-0.5 rounded">
                    Save {selectedProduct.discount}
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              {selectedProduct.description || "High-density luxury streetwear crafted from 100% bio-washed combed cotton with reinforced collar and tailored drop-shoulder seams."}
            </p>

            {/* COLOR SWATCH SELECTOR (Swipes Photo Per Color) */}
            {colorOptions.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold uppercase tracking-wider text-zinc-900">
                    Select Color: <span className="text-emerald-700">{selectedColor}</span>
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    {colorOptions.length} {colorOptions.length === 1 ? 'Shade' : 'Shades'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {colorOptions.map((clr, idx) => {
                    const isSelected = selectedColor === clr.name;
                    return (
                      <button
                        key={`${clr.name}-${idx}`}
                        type="button"
                        onClick={() => handleSelectColorSwatch(clr, idx)}
                        className={`flex items-center space-x-2 px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-zinc-950 text-white border-zinc-950 shadow-md ring-2 ring-zinc-300'
                            : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-800 border-zinc-200'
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

            {/* SIZE SELECTOR WITH SIZE GUIDE MODAL */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold uppercase tracking-wider text-zinc-900">
                  Select Size ({selectedSize}):
                </span>
                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="flex items-center space-x-1 text-emerald-600 hover:text-emerald-700 font-bold font-mono uppercase text-[11px]"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Chart (Inches / CM)</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {(selectedProduct.sizes || ['S', 'M', 'L', 'XL', 'XXL']).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                      selectedSize === sz
                        ? 'bg-zinc-950 text-white border-zinc-950 shadow-md ring-2 ring-zinc-300'
                        : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-800 border-zinc-200'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* QUANTITY & ACTIONS */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                {/* Quantity Controls */}
                <div className="flex items-center border border-zinc-300 rounded-xl overflow-hidden bg-zinc-50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-3 text-zinc-600 hover:bg-zinc-200 text-xs font-bold font-mono transition-colors"
                  >
                    -
                  </button>
                  <span className="px-3 py-3 font-mono font-bold text-xs text-zinc-950 min-w-[28px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-3 text-zinc-600 hover:bg-zinc-200 text-xs font-bold font-mono transition-colors"
                  >
                    +
                  </button>
                </div>

                {/* Add to Bag */}
                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3 px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add To Bag</span>
                </button>
              </div>

              {/* Instant Buy Now Button */}
              <button
                onClick={handleInstantBuy}
                className="w-full py-4 px-6 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center justify-center space-x-2 shadow-lg transition-all"
              >
                <Zap className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Instant Checkout (UPI QR / Card)</span>
              </button>

              {/* Customise Product Button */}
              <button
                type="button"
                onClick={() => openCustomiseModal(selectedProduct)}
                className="w-full py-3 px-6 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all"
              >
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Customise Design / Print on WhatsApp</span>
              </button>
            </div>

            {/* PINCODE DELIVERY SPEED CALCULATOR */}
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-500 block">
                DELIVERY AVAILABILITY &amp; TRANSIT TIME
              </span>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <div className="relative flex-1">
                  <MapPin className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter 6-digit Pincode"
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono font-bold rounded-xl border border-zinc-300 bg-white focus:outline-none focus:border-zinc-900"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2 px-4 rounded-xl bg-zinc-950 text-white font-bold text-xs font-mono uppercase"
                >
                  Verify
                </button>
              </form>
              <p className={`text-xs ${pincodeChecked ? 'text-emerald-700 font-semibold' : 'text-red-600'}`}>
                {pincodeMessage}
              </p>
            </div>

            {/* 3 VALUE PILLARS */}
            <div className="grid grid-cols-3 gap-3 pt-2 text-center">
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <Truck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-zinc-900 block">Flat Shipping</span>
                <span className="text-[9px] text-zinc-500">₹40 Morbi / ₹60 India</span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-zinc-900 block">100% Original</span>
                <span className="text-[9px] text-zinc-400">TEE AND TREND</span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <RotateCcw className="w-4 h-4 text-amber-600 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-zinc-900 block">7-Day Swap</span>
                <span className="text-[9px] text-zinc-400">Easy Exchange</span>
              </div>
            </div>

          </div>

        </div>

        {/* FABRIC ARCHITECTURE & TECHNICAL SPECIFICATIONS */}
        <div className="bg-zinc-50 rounded-3xl border border-zinc-200 p-6 sm:p-10 space-y-6">
          <div className="flex items-center space-x-4 border-b border-zinc-200 pb-3">
            <button
              onClick={() => setActiveTab('specs')}
              className={`text-xs font-mono font-bold uppercase tracking-wider pb-2 border-b-2 transition-colors ${
                activeTab === 'specs' ? 'border-zinc-950 text-zinc-950' : 'border-transparent text-zinc-500 hover:text-black'
              }`}
            >
              Fabric &amp; Silhouette Architecture
            </button>
            <button
              onClick={() => setActiveTab('care')}
              className={`text-xs font-mono font-bold uppercase tracking-wider pb-2 border-b-2 transition-colors ${
                activeTab === 'care' ? 'border-zinc-950 text-zinc-950' : 'border-transparent text-zinc-500 hover:text-black'
              }`}
            >
              Wash &amp; Care Standard
            </button>
          </div>

          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-zinc-700 leading-relaxed">
              <div className="space-y-1.5 p-4 rounded-2xl bg-white border border-zinc-200">
                <span className="font-mono text-[10px] font-bold text-zinc-400 uppercase">YARN SPECIFICATION</span>
                <h4 className="font-extrabold text-sm text-zinc-950">100% Combed Compact Cotton</h4>
                <p>Spun from long-staple Indian fibers to eliminate stray hairs, creating an ultra-smooth face for high-density prints.</p>
              </div>

              <div className="space-y-1.5 p-4 rounded-2xl bg-white border border-zinc-200">
                <span className="font-mono text-[10px] font-bold text-zinc-400 uppercase">STRUCTURAL DENSITY</span>
                <h4 className="font-extrabold text-sm text-zinc-950">{selectedProduct.gsm || '240 GSM'} Weight</h4>
                <p>Pre-shrunk double bio-wash ensures the fabric holds its boxy drape without twisting seams after machine washing.</p>
              </div>

              <div className="space-y-1.5 p-4 rounded-2xl bg-white border border-zinc-200">
                <span className="font-mono text-[10px] font-bold text-zinc-400 uppercase">SEAM ENGINEERING</span>
                <h4 className="font-extrabold text-sm text-zinc-950">Reinforced Ribbed Collar</h4>
                <p>Twin-needle collar ribbing reinforced with spandex prevents neckline sagging and retains tension over repeated wear.</p>
              </div>
            </div>
          )}

          {activeTab === 'care' && (
            <div className="p-4 rounded-2xl bg-white border border-zinc-200 text-xs text-zinc-700 space-y-2">
              <h4 className="font-extrabold text-sm text-zinc-950">Preserving Your Streetwear Garment</h4>
              <ul className="list-disc pl-5 space-y-1 text-zinc-600">
                <li>Machine wash cold inside-out with similar colors.</li>
                <li>Do not bleach or dry clean.</li>
                <li>Tumble dry low or line dry in shade to maintain color depth.</li>
                <li>Iron inside-out on medium heat; avoid directly ironing rubberized or puff graphics.</li>
              </ul>
            </div>
          )}
        </div>

        {/* RELATED SILHOUETTES */}
        {relatedProducts.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="text-xl font-black uppercase tracking-tight text-zinc-950 font-display">
                PAIR WITH OTHER DROPS
              </h3>
              <button
                onClick={() => navigateTo('shop')}
                className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 hover:underline"
              >
                View Category →
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
