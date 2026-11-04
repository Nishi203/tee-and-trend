import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingCart, ShieldCheck, Truck, Tag } from 'lucide-react';

export const CartDrawer = () => {
  const { 
    isCartOpen, 
    setIsCartOpen, 
    cart, 
    removeFromCart, 
    updateCartQuantity, 
    cartSubtotal, 
    cartTotal,
    shippingFee,
    isFreeShipping,
    freeShippingThreshold,
    setIsCheckoutOpen,
    customerUser,
    requireCustomerGoogleAuth,
    navigateTo,
    t,
    showToast
  } = useStore();

  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);

  if (!isCartOpen) return null;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'VIBE15' || promoCode.trim().toUpperCase() === 'RAJ15') {
      const discount = Math.round(cartSubtotal * 0.15);
      setPromoDiscount(discount);
      setPromoApplied(true);
      showToast('Coupon VIBE15 applied! You saved 15%.', 'success');
    } else {
      showToast("Invalid code. Try 'VIBE15' for 15% off!", 'error');
    }
  };

  const handleCheckoutClick = () => {
    setIsCartOpen(false);

    // If customer is not logged in with Google, trigger Google Auth
    if (!customerUser) {
      requireCustomerGoogleAuth(() => {
        setIsCheckoutOpen(true);
      });
      return;
    }

    setIsCheckoutOpen(true);
  };

  const finalTotal = Math.max(0, cartTotal - promoDiscount);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);
  const freeShippingPercent = Math.min(100, Math.round((cartSubtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md shadow-2xl flex flex-col bg-white border-l border-gray-200 text-gray-900">
          
          {/* HEADER */}
          <div className="p-4 sm:p-5 border-b border-gray-200 flex items-center justify-between bg-white">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
              <h2 className="font-extrabold text-base text-gray-900">
                Shopping Cart ({cart.reduce((a, b) => a + b.quantity, 0)} Items)
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* FREE SHIPPING PROGRESS BAR */}
          <div className="px-5 py-3 bg-blue-50/60 border-b border-blue-100 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="flex items-center space-x-1.5 text-gray-700">
                <Truck className="w-3.5 h-3.5 text-blue-600" />
                {isFreeShipping ? (
                  <span className="text-green-700 font-bold">You unlocked FREE Express Delivery!</span>
                ) : (
                  <span>Add <strong className="text-blue-700 font-bold">₹{remainingForFreeShipping}</strong> more for FREE Shipping</span>
                )}
              </span>
              <span className="text-[10px] text-gray-400 font-bold">{freeShippingPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all duration-500 rounded-full"
                style={{ width: `${freeShippingPercent}%` }}
              />
            </div>
          </div>

          {/* CART ITEMS LIST */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                  <ShoppingCart className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-base text-gray-800">Your Cart is Empty</h3>
                  <p className="text-xs text-gray-500">
                    Explore our freshest 240+ GSM oversized drops and add to your bag.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigateTo('shop');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-sm hover:bg-blue-700 transition-all"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div 
                  key={item.cartId}
                  className="flex space-x-3.5 p-3 rounded-xl border border-gray-200 bg-white hover:border-gray-300 transition-all shadow-xs"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-24 object-cover rounded-lg bg-gray-100 border border-gray-100 flex-shrink-0"
                  />

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between">
                        <h4 className="font-bold text-xs text-gray-900 line-clamp-2 leading-snug">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.cartId)}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors ml-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[11px] text-gray-500 mt-1 flex items-center space-x-2">
                        <span>Size: <strong className="text-gray-900 font-semibold">{item.size}</strong></span>
                        <span>•</span>
                        <span>{item.color}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      <div className="flex items-center border border-gray-300 rounded-lg bg-gray-50">
                        <button
                          onClick={() => updateCartQuantity(item.cartId, item.quantity - 1)}
                          className="px-2 py-0.5 text-gray-600 hover:text-blue-600"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.cartId, item.quantity + 1)}
                          className="px-2 py-0.5 text-gray-600 hover:text-blue-600"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-black text-sm text-gray-900">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* FOOTER TOTALS & PROCEED TO CHECKOUT */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gray-200 bg-gray-50 space-y-3">
              
              {/* PROMO COUPON */}
              {!promoApplied ? (
                <form onSubmit={handleApplyPromo} className="flex space-x-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Coupon Code (e.g. VIBE15)"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="w-full bg-white border border-gray-300 pl-8 pr-3 py-1.5 text-xs uppercase font-medium rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-gray-800 hover:bg-gray-900 text-xs font-bold rounded-lg text-white transition-colors"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between text-xs bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg text-green-700 font-medium">
                  <span>Coupon VIBE15 (-15%) Applied</span>
                  <button 
                    onClick={() => { setPromoApplied(false); setPromoDiscount(0); }}
                    className="text-gray-500 hover:text-red-600 text-[11px] underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* BREAKDOWN */}
              <div className="space-y-1.5 text-xs pt-1">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-green-700 font-semibold">
                    <span>Discount (15%)</span>
                    <span>-₹{promoDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charges</span>
                  <span>{isFreeShipping ? <strong className="text-green-700">FREE</strong> : `₹${shippingFee}`}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Total Amount:</span>
                  <span className="text-blue-600 text-base font-black">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* CHECKOUT BUTTON */}
              <button
                onClick={handleCheckoutClick}
                className="w-full py-3.5 px-4 rounded-xl bg-[#FB641B] hover:bg-[#F4511E] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wide flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transition-all"
              >
                <span>Proceed to Checkout (₹{finalTotal.toLocaleString('en-IN')})</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center space-x-2 text-[10px] text-gray-400 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
                <span>100% Safe Payments • Dynamic UPI QR &amp; Razorpay</span>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
