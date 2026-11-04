import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  X, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  QrCode, 
  Banknote, 
  CheckCircle2, 
  ArrowRight,
  Package,
  Sparkles
} from 'lucide-react';

export const CheckoutModal = () => {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    cart, 
    cartTotal, 
    cartSubtotal,
    shippingFee,
    isFreeShipping,
    placeOrder, 
    navigateTo,
    theme, 
    t 
  } = useStore();

  const [step, setStep] = useState('form'); // 'form' | 'success'
  const [orderId, setOrderId] = useState('');

  // Form inputs
  const [formData, setFormData] = useState({
    fullName: 'Raj Solanki',
    email: 'raj.solanki@streetwear.in',
    phone: '9876543210',
    address: '402 Urban Heights, S.G. Highway',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '380054',
    paymentMethod: 'Instant UPI (GPay / PhonePe)'
  });

  if (!isCheckoutOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.address || !formData.pincode) {
      alert("Please fill in all mandatory shipping details.");
      return;
    }

    const generatedId = placeOrder(formData);
    setOrderId(generatedId);
    setStep('success');

    // Trigger lightweight pure JS confetti animation
    triggerConfetti();
  };

  // Pure canvas confetti animation without extra bulky dependencies
  const triggerConfetti = () => {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.zIndex = '99999';
    canvas.style.pointerEvents = 'none';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = [];
    const colors = ['#C6FF00', '#ffffff', '#b4e600', '#00e5ff', '#ff007f'];

    for (let i = 0; i < 90; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.3,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        velY: Math.random() * 3 + 2,
        velX: (Math.random() - 0.5) * 4,
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10
      });
    }

    let frame = 0;
    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.y += p.velY;
        p.x += p.velX;
        p.rot += p.rotSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });

      if (frame < 120) {
        requestAnimationFrame(animate);
      } else {
        canvas.remove();
      }
    };
    animate();
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setStep('form');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md">
      <div 
        className={`relative w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl border transition-all ${
          theme === 'dark' 
            ? 'bg-[#151515] border-[#2A2A2A] text-white' 
            : 'bg-white border-zinc-200 text-black'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-[#111111]">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-[#C6FF00]" />
            <h2 className="font-display font-black text-base uppercase tracking-wider text-white">
              TEE AND TREND CHECKOUT VAULT
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: FORM & SUMMARY */}
        {step === 'form' && (
          <form onSubmit={handleFormSubmit} className="p-6 sm:p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              
              {/* SHIPPING INFORMATION (7 COLS) */}
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-wider mb-2">
                  <Truck className="w-4 h-4" />
                  <span>Pan-India Delivery Address</span>
                </div>

                <div className="space-y-3 text-xs font-mono">
                  <div>
                    <label className="block text-zinc-400 mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1">Mobile Phone *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">Email (For Invoice)</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-400 mb-1">Street Address, Apt / Floor *</label>
                    <textarea
                      name="address"
                      rows={2}
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1">City *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">State *</label>
                      <input
                        type="text"
                        name="state"
                        required
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">Pincode *</label>
                      <input
                        type="text"
                        name="pincode"
                        maxLength={6}
                        required
                        value={formData.pincode}
                        onChange={handleInputChange}
                        className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                      />
                    </div>
                  </div>
                </div>

                {/* PAYMENT METHOD SELECTION */}
                <div className="pt-4 border-t border-zinc-800 space-y-2">
                  <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-2">
                    Payment Gateway
                  </label>

                  <div className="space-y-2 text-xs font-mono">
                    <label className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      formData.paymentMethod.includes('UPI')
                        ? 'border-[#C6FF00] bg-[#1D1D1D]'
                        : 'border-zinc-800 bg-[#141414] hover:border-zinc-700'
                    }`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Instant UPI (GPay / PhonePe / Paytm)"
                        checked={formData.paymentMethod.includes('UPI')}
                        onChange={handleInputChange}
                        className="text-[#C6FF00] focus:ring-[#C6FF00]"
                      />
                      <QrCode className="w-4 h-4 text-[#C6FF00]" />
                      <div className="flex-1">
                        <strong className="text-white block">Instant UPI QR / Direct Pay</strong>
                        <span className="text-[10px] text-zinc-400">Zero surcharge. Instant payment verification.</span>
                      </div>
                    </label>

                    <label className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      formData.paymentMethod.includes('Card')
                        ? 'border-[#C6FF00] bg-[#1D1D1D]'
                        : 'border-zinc-800 bg-[#141414] hover:border-zinc-700'
                    }`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Credit / Debit Card (Visa, MC, RuPay)"
                        checked={formData.paymentMethod.includes('Card')}
                        onChange={handleInputChange}
                        className="text-[#C6FF00] focus:ring-[#C6FF00]"
                      />
                      <CreditCard className="w-4 h-4 text-[#C6FF00]" />
                      <div className="flex-1">
                        <strong className="text-white block">Credit or Debit Card</strong>
                        <span className="text-[10px] text-zinc-400">Visa, Mastercard, RuPay &amp; NetBanking</span>
                      </div>
                    </label>

                    <label className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      formData.paymentMethod.includes('COD')
                        ? 'border-[#C6FF00] bg-[#1D1D1D]'
                        : 'border-zinc-800 bg-[#141414] hover:border-zinc-700'
                    }`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Cash on Delivery (COD)"
                        checked={formData.paymentMethod.includes('COD')}
                        onChange={handleInputChange}
                        className="text-[#C6FF00] focus:ring-[#C6FF00]"
                      />
                      <Banknote className="w-4 h-4 text-[#C6FF00]" />
                      <div className="flex-1">
                        <strong className="text-white block">Cash on Delivery (COD)</strong>
                        <span className="text-[10px] text-zinc-400">Pay cash or UPI at the doorstep upon arrival</span>
                      </div>
                    </label>
                  </div>
                </div>

              </div>

              {/* ORDER SUMMARY (5 COLS) */}
              <div className="md:col-span-5 bg-[#111111] p-5 rounded-xl border border-zinc-800 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-white mb-3">
                    Street Bag Summary
                  </h3>

                  <div className="max-h-52 overflow-y-auto space-y-2 pr-1 mb-4 text-xs font-mono">
                    {cart.map((item) => (
                      <div key={item.cartId} className="flex justify-between items-center py-1.5 border-b border-zinc-800">
                        <div>
                          <div className="font-bold text-white line-clamp-1">{item.name}</div>
                          <div className="text-[10px] text-zinc-500">Size {item.size} • Qty {item.quantity}</div>
                        </div>
                        <span className="font-bold text-[#C6FF00]">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 text-xs font-mono pt-2 border-t border-zinc-800">
                    <div className="flex justify-between text-zinc-400">
                      <span>Subtotal</span>
                      <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Express Shipping</span>
                      <span>{isFreeShipping ? <strong className="text-[#C6FF00]">FREE</strong> : `₹${shippingFee}`}</span>
                    </div>
                    <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-zinc-800">
                      <span>Total Due</span>
                      <span className="text-[#C6FF00]">₹{cartTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 space-y-3">
                  <button
                    type="submit"
                    className="w-full py-4 rounded bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all shadow-xl shadow-[#C6FF00]/25"
                  >
                    <span>Confirm &amp; Place Order • ₹{cartTotal.toLocaleString('en-IN')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="text-center text-[10px] font-mono text-zinc-500">
                    🔒 SSL 256-bit encrypted checkout. 100% money back guarantee.
                  </div>
                </div>

              </div>

            </div>
          </form>
        )}

        {/* STEP 2: ORDER CONFIRMATION CELEBRATION */}
        {step === 'success' && (
          <div className="p-8 sm:p-12 text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-[#C6FF00]/20 border-2 border-[#C6FF00] flex items-center justify-center mx-auto text-[#C6FF00] animate-bounce-short">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-mono font-bold text-[#C6FF00] tracking-widest uppercase">
                DROP RESERVATION SECURED
              </span>
              <h2 className="font-display font-black text-3xl sm:text-4xl uppercase text-white mt-1">
                {t('orderSuccessTitle')}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 font-mono mt-2 max-w-md mx-auto">
                {t('orderSuccessSubtitle')}
              </p>
            </div>

            {/* ORDER CARD */}
            <div className="max-w-md mx-auto p-5 rounded-xl bg-[#1D1D1D] border border-zinc-800 text-xs font-mono text-left space-y-2">
              <div className="flex justify-between border-b border-zinc-800 pb-2">
                <span className="text-zinc-500">ORDER TRACKING ID:</span>
                <strong className="text-[#C6FF00] text-sm">{orderId}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">SHIPPING TO:</span>
                <span className="text-white">{formData.fullName}, {formData.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">PAYMENT STATUS:</span>
                <span className="text-emerald-400">● {formData.paymentMethod.includes('COD') ? 'Pending COD' : 'Verified'}</span>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-2">
                <span className="text-zinc-500">ESTIMATED DELIVERY:</span>
                <span className="text-white font-bold">2 - 3 Business Days via BlueDart Express</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
              <button
                onClick={() => {
                  handleClose();
                  navigateTo('shop');
                }}
                className="px-6 py-3 rounded bg-[#C6FF00] text-black font-extrabold text-xs uppercase font-mono tracking-wider hover:bg-[#b0ea00] transition-colors"
              >
                Continue Street Shopping
              </button>

              <button
                onClick={() => {
                  handleClose();
                  navigateTo('admin');
                }}
                className="px-6 py-3 rounded bg-[#1D1D1D] text-white hover:text-[#C6FF00] border border-zinc-700 text-xs font-mono uppercase tracking-wider transition-colors"
              >
                View in Admin Orders Portal →
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
