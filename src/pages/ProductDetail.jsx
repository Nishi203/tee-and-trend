import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { 
  Heart, 
  ShoppingCart, 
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
  MapPin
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
    showToast 
  } = useStore();

  if (!selectedProduct) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">No Product Selected</h2>
        <button
          onClick={() => navigateTo('shop')}
          className="px-6 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-sm"
        >
          Explore Shop
        </button>
      </div>
    );
  }

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(selectedProduct.sizes?.[0] || 'L');
  const [selectedColor, setSelectedColor] = useState(selectedProduct.colors?.[0]?.name || 'Standard');
  const [pincode, setPincode] = useState('380054');
  const [pincodeChecked, setPincodeChecked] = useState(true);
  const [pincodeMessage, setPincodeMessage] = useState('Free Delivery by Tomorrow, 5 PM to 380054');

  const isFavorited = isInWishlist(selectedProduct.id);

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode.length === 6 && /^\d+$/.test(pincode)) {
      setPincodeChecked(true);
      setPincodeMessage(`Free Delivery by Tomorrow, 5 PM to ${pincode} via Express Dispatch`);
      showToast(`Pincode ${pincode} is serviceable!`, 'success');
    } else {
      setPincodeChecked(false);
      setPincodeMessage('Please enter a valid 6-digit Indian Postal Pincode.');
    }
  };

  const handleAddToCart = () => {
    addToCart(selectedProduct, selectedSize, selectedColor, 1);
  };

  const handleInstantBuy = () => {
    addToCart(selectedProduct, selectedSize, selectedColor, 1);
    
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
    .filter(p => p.id !== selectedProduct.id)
    .slice(0, 4);

  return (
    <div className="bg-[#F1F2F4] min-h-screen py-5">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        
        {/* BREADCRUMB STRIP */}
        <div className="text-xs text-gray-500 flex items-center space-x-1.5">
          <button onClick={() => navigateTo('home')} className="hover:text-blue-600">Home</button>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <button onClick={() => navigateTo('shop')} className="hover:text-blue-600">Streetwear</button>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="text-gray-500">{selectedProduct.category}</span>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="text-gray-900 font-semibold truncate max-w-xs">{selectedProduct.name}</span>
        </div>

        {/* MAIN PRODUCT DETAIL CARD (Flipkart / Amazon Split Screen) */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-4 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* LEFT COLUMN: IMAGE GALLERY (5 cols) */}
            <div className="lg:col-span-5 flex flex-col sm:flex-row gap-4">
              
              {/* Vertical Thumbnail Strip */}
              <div className="flex sm:flex-col gap-2 order-2 sm:order-1 overflow-x-auto sm:overflow-y-auto">
                {selectedProduct.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 bg-gray-100 ${
                      activeImageIndex === idx ? 'border-blue-600 shadow-md ring-2 ring-blue-100' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img src={img} alt={`Angle ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Main Preview Container */}
              <div className="flex-1 order-1 sm:order-2">
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 shadow-inner group">
                  <img
                    src={selectedProduct.images[activeImageIndex]}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-500 cursor-crosshair"
                  />

                  {/* Top Wishlist & Share buttons */}
                  <div className="absolute top-3 right-3 flex items-center space-x-2 z-10">
                    <button
                      onClick={handleShare}
                      className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-600 shadow-sm flex items-center justify-center transition-all"
                      title="Share link"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleWishlist(selectedProduct.id)}
                      className={`w-9 h-9 rounded-full shadow-sm flex items-center justify-center transition-all ${
                        isFavorited
                          ? 'bg-red-50 text-red-500 border border-red-200'
                          : 'bg-white/90 hover:bg-white text-gray-500 hover:text-red-500'
                      }`}
                      title="Wishlist"
                    >
                      <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                    </button>
                  </div>

                  {/* Plus Assured badge */}
                  <div className="absolute bottom-3 left-3 bg-blue-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-md shadow-sm">
                    ✦ Plus Assured • 100% Cotton
                  </div>
                </div>

                {/* Direct Action Buttons Under Photo on Large Screens */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <button
                    onClick={handleAddToCart}
                    className="py-3 px-4 rounded-xl bg-[#FF9F00] hover:bg-[#F29400] text-gray-900 font-extrabold text-sm shadow-sm transition-all flex items-center justify-center space-x-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>ADD TO CART</span>
                  </button>

                  <button
                    onClick={handleInstantBuy}
                    className="py-3 px-4 rounded-xl bg-[#FB641B] hover:bg-[#F4511E] text-white font-extrabold text-sm shadow-sm transition-all flex items-center justify-center space-x-2"
                  >
                    <Zap className="w-4 h-4 fill-white" />
                    <span>BUY NOW</span>
                  </button>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: PRODUCT INFO & OFFERS (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              
              {/* Brand & Title */}
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">
                  TEE AND TREND • RAJ SOLANKI OFFICIAL STORE
                </span>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight">
                  {selectedProduct.name}
                </h1>
                <p className="text-xs text-gray-500 mt-1">
                  {selectedProduct.gsm} • {selectedProduct.fit} • Bio-Washed Drop-Shoulder Silhouette
                </p>
              </div>

              {/* Flipkart Rating Strip */}
              <div className="flex items-center space-x-3 text-xs">
                <div className="flex items-center space-x-1 bg-green-700 text-white px-2 py-0.5 rounded-md font-bold text-xs">
                  <span>{selectedProduct.rating || '4.9'}</span>
                  <Star className="w-3 h-3 fill-white text-white" />
                </div>
                <span className="text-gray-500 font-medium">
                  {selectedProduct.reviewsCount || 184} Ratings &amp; 42 Reviews
                </span>
                <span className="text-blue-600 font-semibold">• #1 in Streetwear Oversized</span>
              </div>

              {/* Price & Discounts Block */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div className="flex items-baseline space-x-3">
                  <span className="text-2xl sm:text-3xl font-black text-gray-900">
                    ₹{selectedProduct.price}
                  </span>
                  {selectedProduct.originalPrice && (
                    <span className="text-sm text-gray-400 line-through">
                      ₹{selectedProduct.originalPrice}
                    </span>
                  )}
                  {selectedProduct.discount && (
                    <span className="text-sm font-extrabold text-green-600">
                      {selectedProduct.discount}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-gray-500 mt-1">
                  Inclusive of all taxes • <strong>100% Prepaid Safe</strong> (Pre-filled Dynamic UPI &amp; Razorpay)
                </div>
              </div>

              {/* Bank & Payment Offers Box (Flipkart Style) */}
              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-200/80 space-y-2 text-xs">
                <div className="font-bold text-blue-950 flex items-center space-x-1.5">
                  <Tag className="w-4 h-4 text-blue-600" />
                  <span>Available Offers &amp; Discounts</span>
                </div>

                <div className="space-y-1.5 text-gray-700">
                  <div className="flex items-start space-x-2">
                    <span className="font-bold text-blue-600">• Bank Offer:</span>
                    <span>Instant ₹100 flat discount on prepaid orders via <strong>Dynamic UPI QR</strong> (Amount automatically locked to ₹{selectedProduct.price}).</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="font-bold text-blue-600">• Special Price:</span>
                    <span>Get extra 15% off with coupon code <strong className="text-blue-700 font-mono">VIBE15</strong> on your order.</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="font-bold text-blue-600">• Partner Offer:</span>
                    <span>Buy 2 Oversized Tees &amp; get flat ₹150 off with code <strong className="text-blue-700 font-mono">VIBE150</strong>.</span>
                  </div>
                </div>
              </div>

              {/* Size Selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    Select Size
                  </span>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Chart / Measurements</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedProduct.sizes?.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`h-11 px-4 rounded-xl font-bold text-xs transition-all border ${
                        selectedSize === sz
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-white text-gray-800 border-gray-300 hover:border-blue-400'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Swatches */}
              {selectedProduct.colors && (
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-800 block mb-2">
                    Color: <strong className="text-gray-900">{selectedColor}</strong>
                  </span>
                  <div className="flex items-center space-x-3">
                    {selectedProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${
                          selectedColor === c.name ? 'border-blue-600 ring-2 ring-blue-200' : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      >
                        {selectedColor === c.name && (
                          <Check className={`w-3.5 h-3.5 ${c.hex === '#e0dcd3' || c.hex === '#f3f0ea' ? 'text-black' : 'text-white'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pincode Delivery Check */}
              <div className="border-t border-gray-200 pt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-800 block mb-2">
                  Delivery Options
                </span>
                <form onSubmit={handleCheckPincode} className="flex items-center gap-2 max-w-sm">
                  <div className="relative flex-1">
                    <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="Enter 6-digit Pincode"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2 px-4 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors shadow-xs"
                  >
                    Check
                  </button>
                </form>

                {pincodeMessage && (
                  <div className={`mt-2 text-xs flex items-center space-x-1.5 ${pincodeChecked ? 'text-green-700 font-medium' : 'text-red-600'}`}>
                    <Truck className="w-3.5 h-3.5" />
                    <span>{pincodeMessage}</span>
                  </div>
                )}
              </div>

              {/* Product Specifications Table */}
              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-3">
                  Product Details &amp; Specifications
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-gray-50">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Fabric</span>
                    <span className="font-bold text-gray-800">100% Super-Combed Cotton</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-gray-50">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Fabric Weight</span>
                    <span className="font-bold text-gray-800">{selectedProduct.gsm}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-gray-50">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Fit</span>
                    <span className="font-bold text-gray-800">{selectedProduct.fit}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-gray-50">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Neck</span>
                    <span className="font-bold text-gray-800">Ribbed Crew Neck (Non-Sag)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-gray-50">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Wash Care</span>
                    <span className="font-bold text-gray-800">Machine Wash Cold / Inside Out</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-gray-50">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Country of Origin</span>
                    <span className="font-bold text-gray-800">India (Curated by Raj Solanki)</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* RELATED PRODUCTS RECOMMENDATION (Amazon Style "Customers who viewed this also viewed") */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-5">
            <h2 className="text-lg font-black text-gray-900">
              SIMILAR STREETWEAR DROPS
            </h2>
            <button
              onClick={() => navigateTo('shop')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              View More
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
