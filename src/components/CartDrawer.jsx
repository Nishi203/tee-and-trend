import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Truck } from 'lucide-react';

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
    navigateTo,
    theme,
    t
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
    } else {
      alert("Invalid code. Try 'VIBE15' for 15% off!");
    }
  };

  const finalTotal = Math.max(0, cartTotal - promoDiscount);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);
  const freeShippingPercent = Math.min(100, Math.round((cartSubtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div 
          className={`w-screen max-w-md shadow-2xl flex flex-col transition-transform ${
            theme === 'dark' 
              ? 'bg-[#151515] border-l border-[#262626] text-white' 
              : 'bg-white border-l border-zinc-200 text-black'
          }`}
        >
          
          {/* HEADER */}
          <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-[#C6FF00]" />
              <h2 className="font-display font-extrabold text-base tracking-wider uppercase">
                {t('yourCart')} ({cart.reduce((a, b) => a + b.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded hover:bg-zinc-800/50 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* FREE SHIPPING PROGRESS BAR */}
          <div className="px-5 py-3 bg-[#111111] border-b border-zinc-800 text-xs">
            <div className="flex items-center justify-between mb-1.5 font-mono">
              <span className="flex items-center space-x-1.5 text-zinc-300">
                <Truck className="w-3.5 h-3.5 text-[#C6FF00]" />
                {isFreeShipping ? (
                  <span className="text-[#C6FF00] font-bold">FREE EXPRESS SHIPPING UNLOCKED!</span>
                ) : (
                  <span>Add <strong className="text-[#C6FF00]">₹{remainingForFreeShipping}</strong> for FREE Shipping</span>
                )}
              </span>
              <span className="text-[10px] text-zinc-500">{freeShippingPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#C6FF00] transition-all duration-500 rounded-full"
                style={{ width: `${freeShippingPercent}%` }}
              />
            </div>
          </div>

          {/* CART ITEMS LIST */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-zinc-800/50 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-8 h-8 text-zinc-500" />
                </div>
                <h3 className="font-display font-bold text-lg mb-1">{t('cartEmpty')}</h3>
                <p className="text-xs text-zinc-400 max-w-xs mb-6">
                  Check out our latest streetwear drops and heavyweight essentials.
                </p>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigateTo('shop');
                  }}
                  className="px-6 py-2.5 rounded bg-[#C6FF00] text-black font-extrabold text-xs uppercase tracking-wider hover:bg-[#b0e800] transition-colors"
                >
                  {t('startShopping')}
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div 
                  key={item.cartId}
                  className="flex space-x-3.5 p-3 rounded-lg bg-[#1D1D1D] border border-zinc-800"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-24 object-cover rounded bg-black flex-shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-display font-bold text-xs leading-snug line-clamp-2 pr-2">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.cartId)}
                          className="text-zinc-500 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center space-x-2 text-[11px] font-mono text-zinc-400 mt-1">
                        <span>Size: <strong className="text-white">{item.size}</strong></span>
                        <span>•</span>
                        <span>{item.color}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-zinc-700 rounded bg-[#151515]">
                        <button
                          onClick={() => updateCartQuantity(item.cartId, item.quantity - 1)}
                          className="px-2 py-0.5 text-zinc-400 hover:text-white"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.cartId, item.quantity + 1)}
                          className="px-2 py-0.5 text-zinc-400 hover:text-white"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-mono font-extrabold text-sm text-[#C6FF00]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* FOOTER TOTALS & CHECKOUT */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-zinc-800 bg-[#111111] space-y-3">
              
              {/* PROMO CODE */}
              {!promoApplied ? (
                <form onSubmit={handleApplyPromo} className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter code (e.g. VIBE15)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 bg-[#1A1A1A] border border-zinc-700 px-3 py-1.5 text-xs uppercase font-mono rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-mono font-bold rounded text-white transition-colors"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between text-xs font-mono bg-emerald-950/60 border border-emerald-500/40 px-3 py-2 rounded text-emerald-400">
                  <span>Code VIBE15 (-15%) Applied</span>
                  <button 
                    onClick={() => { setPromoApplied(false); setPromoDiscount(0); }}
                    className="text-zinc-400 hover:text-white text-[10px] underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* BREAKDOWN */}
              <div className="space-y-1.5 text-xs font-mono pt-2 border-t border-zinc-800">
                <div className="flex justify-between text-zinc-400">
                  <span>{t('subtotal')}</span>
                  <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Street Discount</span>
                    <span>-₹{promoDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-400">
                  <span>{t('shipping')}</span>
                  <span>{isFreeShipping ? <strong className="text-[#C6FF00]">FREE</strong> : `₹${shippingFee}`}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-zinc-800">
                  <span>{t('total')}</span>
                  <span className="text-[#C6FF00] text-base">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* CHECKOUT BUTTON */}
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className="w-full py-3.5 px-4 rounded bg-[#C6FF00] hover:bg-[#b3ea00] text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-xl shadow-[#C6FF00]/20"
              >
                <span>{t('checkout')} • ₹{finalTotal.toLocaleString('en-IN')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center space-x-3 text-[10px] font-mono text-zinc-500 pt-1">
                <span className="flex items-center space-x-1">
                  <ShieldCheck className="w-3 h-3 text-[#C6FF00]" />
                  <span>256-Bit SSL Encrypted</span>
                </span>
                <span>•</span>
                <span>Dynamic UPI / Razorpay Cards</span>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
