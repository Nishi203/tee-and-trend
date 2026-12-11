import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Truck, Tag, Zap
} from 'lucide-react';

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
    morbiShippingFee,
    outsideMorbiShippingFee,
    isMorbiOrder,
    setDeliveryCity,
    setIsCheckoutOpen,
    customerUser,
    requireCustomerGoogleAuth,
    navigateTo,
    showToast
  } = useStore();

  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);

  if (!isCartOpen) return null;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === 'VIBE15' || code === 'RAJ15') {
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
    if (!customerUser) {
      requireCustomerGoogleAuth(() => {
        setIsCheckoutOpen(true);
      });
      return;
    }
    setIsCheckoutOpen(true);
  };

  const finalTotal = Math.max(0, cartTotal - promoDiscount);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 flex pl-10 max-w-full">
        <div className="w-screen max-w-md flex flex-col bg-white border-l border-zinc-200 shadow-2xl text-zinc-900">
          
          {/* HEADER */}
          <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between bg-white">
            <div className="flex items-center space-x-2.5">
              <ShoppingBag className="w-5 h-5 text-zinc-900" />
              <h2 className="font-extrabold text-sm uppercase tracking-wider text-zinc-950">
                Shopping Bag
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-zinc-950 text-white text-[10px] font-mono font-bold">
                {cart.reduce((a, b) => a + b.quantity, 0)}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* SHIPPING RATE SELECTOR (MORBI ₹40 vs OUTSIDE MORBI ₹60) */}
          {cart.length > 0 && (
            <div className="px-5 py-3 bg-zinc-50 border-b border-zinc-200 text-xs space-y-2">
              <div className="flex items-center justify-between text-zinc-700">
                <div className="flex items-center space-x-1.5 font-semibold">
                  <Truck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Delivery Shipping Zone</span>
                </div>
                <span className="font-mono font-bold text-emerald-700">
                  {isMorbiOrder ? `Morbi (₹${morbiShippingFee})` : `Outside Morbi (₹${outsideMorbiShippingFee})`}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryCity('Morbi')}
                  className={`py-1.5 px-2.5 rounded-lg text-[11px] font-mono font-bold border transition-all ${
                    isMorbiOrder
                      ? 'bg-zinc-950 text-white border-zinc-950 shadow-2xs'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  Morbi City · ₹{morbiShippingFee}
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryCity('Outside Morbi')}
                  className={`py-1.5 px-2.5 rounded-lg text-[11px] font-mono font-bold border transition-all ${
                    !isMorbiOrder
                      ? 'bg-zinc-950 text-white border-zinc-950 shadow-2xs'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  Outside Morbi · ₹{outsideMorbiShippingFee}
                </button>
              </div>
            </div>
          )}

          {/* CART ITEMS */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-5">
                <div className="w-16 h-16 rounded-2xl bg-zinc-100 flex items-center justify-center">
                  <ShoppingBag className="w-7 h-7 text-zinc-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-base text-zinc-950">Your Bag is Empty</h3>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                    Browse our 240+ GSM streetwear atelier drops and add pieces to your bag.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigateTo('shop');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-zinc-950 text-white font-bold text-xs uppercase tracking-wider"
                >
                  Explore Drops
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div 
                  key={item.cartId}
                  className="flex gap-3.5 p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50 hover:border-zinc-300 transition-colors"
                >
                  <div className="w-16 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-zinc-100 border border-zinc-200">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <h4 className="text-xs font-bold text-zinc-950 leading-snug line-clamp-2">
                      {item.name}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-500 uppercase font-semibold">
                      <span className="px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-700">{item.size}</span>
                      {item.color && item.color !== 'Standard' && (
                        <span className="px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-700">{item.color}</span>
                      )}
                    </div>
                    <div className="text-sm font-black text-zinc-950 font-mono">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>

                    {/* Qty Controls */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center border border-zinc-300 rounded-lg overflow-hidden bg-white text-xs">
                        <button
                          onClick={() => updateCartQuantity(item.cartId, item.quantity - 1)}
                          className="px-2.5 py-1 hover:bg-zinc-100 text-zinc-700 font-bold font-mono transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 py-1 font-bold font-mono text-zinc-950">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.cartId, item.quantity + 1)}
                          className="px-2.5 py-1 hover:bg-zinc-100 text-zinc-700 font-bold font-mono transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.cartId)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* FOOTER: PROMO CODE + ORDER SUMMARY */}
          {cart.length > 0 && (
            <div className="border-t border-zinc-200 px-5 py-5 space-y-4 bg-white">
              
              {/* Promo Code */}
              {!promoApplied ? (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Coupon code (try VIBE15)"
                      className="w-full pl-9 pr-3 py-2.5 text-xs font-mono font-bold rounded-xl border border-zinc-300 bg-zinc-50 focus:outline-none focus:border-zinc-900 text-zinc-900 placeholder-zinc-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-4 rounded-xl bg-zinc-950 text-white font-bold text-xs uppercase font-mono"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 font-mono">
                  <span>✓ VIBE15 Applied — 15% Off</span>
                  <span className="text-emerald-700">-₹{promoDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}

              {/* Summary */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal ({cart.reduce((a,b) => a+b.quantity,0)} items)</span>
                  <span className="font-mono font-bold">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount (VIBE15)</span>
                    <span className="font-mono font-bold">-₹{promoDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span className="flex items-center space-x-1">
                    <Truck className="w-3 h-3 text-zinc-500" />
                    <span>Shipping ({isMorbiOrder ? 'Morbi' : 'Outside Morbi'})</span>
                  </span>
                  <span className="font-mono font-bold text-zinc-900">
                    ₹{shippingFee}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-zinc-200 text-sm font-black text-zinc-950">
                  <span>Total Payable</span>
                  <span className="font-mono">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckoutClick}
                className="w-full py-3.5 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 shadow-lg transition-all"
              >
                <Zap className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Secure Checkout via UPI / Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Trust row */}
              <div className="flex items-center justify-center space-x-4 text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                <span className="flex items-center space-x-1"><ShieldCheck className="w-3 h-3 text-emerald-500" /><span>100% Secure</span></span>
                <span>•</span>
                <span>UPI / Cards / Net Banking</span>
                <span>•</span>
                <span>Encrypted</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
