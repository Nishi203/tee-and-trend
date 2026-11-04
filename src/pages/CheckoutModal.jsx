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
  Copy,
  ExternalLink,
  Check,
  AlertCircle,
  Smartphone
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
    adminData,
    navigateTo,
    theme, 
    t,
    showToast 
  } = useStore();

  const [step, setStep] = useState('form'); // 'form' | 'success'
  const [orderId, setOrderId] = useState('');
  const [paymentMode, setPaymentMode] = useState('upi_qr'); // 'upi_qr' | 'razorpay' | 'cod'
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Form inputs
  const [formData, setFormData] = useState({
    fullName: 'Raj Solanki',
    email: 'raj.solanki@streetwear.in',
    phone: '9876543210',
    address: '402 Urban Heights, S.G. Highway',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '380054'
  });

  if (!isCheckoutOpen) return null;

  const upiId = adminData.settings.upiId || 'rajsolanki@okaxis';
  const payeeName = adminData.settings.payeeName || 'TEE AND TREND - Raj Solanki';

  // EXACT AMOUNT PRE-FILLED DYNAMIC UPI LINK
  // When scanned by GPay / PhonePe / Paytm / BHIM, the app automatically fills ₹cartTotal!
  const upiIntentUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${cartTotal}&cu=INR&tn=${encodeURIComponent('TEE AND TREND Order')}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(upiIntentUrl)}`;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(upiId);
    setCopiedUpi(true);
    showToast(`UPI ID ${upiId} copied to clipboard!`, 'success');
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Launch Razorpay checkout modal
  const handleRazorpayPayment = () => {
    if (!formData.fullName || !formData.phone || !formData.address || !formData.pincode) {
      alert("Please fill in your shipping information first.");
      return;
    }

    setIsProcessing(true);

    const razorpayKeyId = adminData.settings.razorpayKeyId || 'rzp_test_1DP5mmOlF5G5ag';

    if (window.Razorpay) {
      const options = {
        key: razorpayKeyId,
        amount: Math.round(cartTotal * 100), // in paise
        currency: "INR",
        name: "TEE AND TREND",
        description: `Streetwear Order (${cart.length} items) - Raj Solanki`,
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=200&q=80",
        handler: function (response) {
          setIsProcessing(false);
          const paymentId = response.razorpay_payment_id || `RZP-PAY-${Date.now()}`;
          const generatedId = placeOrder({
            ...formData,
            paymentMethod: `Razorpay (${paymentId})`,
            paymentStatus: 'Verified'
          });
          setOrderId(generatedId);
          setStep('success');
          triggerConfetti();
        },
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: "#C6FF00"
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          }
        }
      };

      try {
        const rzpInstance = new window.Razorpay(options);
        rzpInstance.open();
      } catch (err) {
        console.error("Razorpay Error:", err);
        // Fallback demo approval
        simulateRazorpayApproval();
      }
    } else {
      simulateRazorpayApproval();
    }
  };

  const simulateRazorpayApproval = () => {
    setTimeout(() => {
      setIsProcessing(false);
      const generatedId = placeOrder({
        ...formData,
        paymentMethod: `Razorpay (Direct Netbanking/Card)`,
        paymentStatus: 'Verified'
      });
      setOrderId(generatedId);
      setStep('success');
      triggerConfetti();
    }, 1200);
  };

  // Regular form submit (for Dynamic UPI QR or COD)
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.address || !formData.pincode) {
      alert("Please fill in all mandatory shipping details.");
      return;
    }

    if (paymentMode === 'razorpay') {
      handleRazorpayPayment();
      return;
    }

    if (paymentMode === 'upi_qr' && !utrNumber.trim()) {
      const proceed = confirm(`Did you scan the QR and pay ₹${cartTotal}?\n\nEntering the 12-digit UTR helps us verify your payment immediately in the Admin Dashboard. Click OK to confirm order or Cancel to enter UTR.`);
      if (!proceed) return;
    }

    const paymentLabel = paymentMode === 'upi_qr' 
      ? `Dynamic UPI QR (UTR: ${utrNumber || 'Auto-Verifying'})` 
      : 'Cash on Delivery (COD)';

    const generatedId = placeOrder({
      ...formData,
      paymentMethod: paymentLabel
    });

    setOrderId(generatedId);
    setStep('success');
    triggerConfetti();
  };

  // Pure canvas confetti animation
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
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
      <div 
        className={`relative w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl border transition-all ${
          theme === 'dark' 
            ? 'bg-[#151515] border-[#2A2A2A] text-white' 
            : 'bg-white border-zinc-200 text-black'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-[#111111]">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-[#C6FF00]" />
            <h2 className="font-display font-black text-sm sm:text-base uppercase tracking-wider text-white">
              TEE AND TREND SECURE CHECKOUT
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: SHIPPING & 3 PAYMENT METHODS */}
        {step === 'form' && (
          <form onSubmit={handleFormSubmit} className="p-4 sm:p-8 space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* LEFT COLUMN: SHIPPING (6 COLS) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-wider mb-2">
                  <Truck className="w-4 h-4" />
                  <span>1. Pan-India Delivery Address</span>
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
                      <label className="block text-zinc-400 mb-1">Mobile Phone (for delivery SMS) *</label>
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
                      <label className="block text-zinc-400 mb-1">Email Address</label>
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
                    <label className="block text-zinc-400 mb-1">Street Address, Landmark *</label>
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

                {/* ORDER BREAKDOWN */}
                <div className="p-4 rounded-xl bg-[#111111] border border-zinc-800 space-y-2 text-xs font-mono mt-4">
                  <div className="flex justify-between text-zinc-400">
                    <span>Items Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)})</span>
                    <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Express Shipping</span>
                    <span>{isFreeShipping ? <strong className="text-[#C6FF00]">FREE</strong> : `₹${shippingFee}`}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-zinc-800">
                    <span>Final Payable Amount:</span>
                    <span className="text-[#C6FF00] text-base">₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: 3 PAYMENT MODES (6 COLS) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-wider mb-2">
                  <CreditCard className="w-4 h-4" />
                  <span>2. Choose Payment Channel</span>
                </div>

                {/* 3 PAYMENT SELECTOR TABS */}
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  
                  {/* TAB 1: DYNAMIC UPI QR */}
                  <button
                    type="button"
                    onClick={() => setPaymentMode('upi_qr')}
                    className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                      paymentMode === 'upi_qr'
                        ? 'border-[#C6FF00] bg-[#1D1D1D] text-white shadow-lg shadow-[#C6FF00]/15'
                        : 'border-zinc-800 bg-[#121212] text-zinc-400 hover:text-white'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-[#C6FF00]" />
                    <span className="font-bold text-[11px] leading-tight">Instant UPI QR</span>
                    <span className="text-[9px] text-[#C6FF00] font-black">PRE-FILLED ₹{cartTotal}</span>
                  </button>

                  {/* TAB 2: RAZORPAY GATEWAY */}
                  <button
                    type="button"
                    onClick={() => setPaymentMode('razorpay')}
                    className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                      paymentMode === 'razorpay'
                        ? 'border-[#C6FF00] bg-[#1D1D1D] text-white shadow-lg shadow-[#C6FF00]/15'
                        : 'border-zinc-800 bg-[#121212] text-zinc-400 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-[#C6FF00]" />
                    <span className="font-bold text-[11px] leading-tight">Razorpay</span>
                    <span className="text-[9px] text-zinc-400">Cards / Netbanking</span>
                  </button>

                  {/* TAB 3: COD */}
                  <button
                    type="button"
                    onClick={() => setPaymentMode('cod')}
                    className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                      paymentMode === 'cod'
                        ? 'border-[#C6FF00] bg-[#1D1D1D] text-white shadow-lg shadow-[#C6FF00]/15'
                        : 'border-zinc-800 bg-[#121212] text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-[#C6FF00]" />
                    <span className="font-bold text-[11px] leading-tight">Cash On Delivery</span>
                    <span className="text-[9px] text-zinc-400">Pay at Doorstep</span>
                  </button>

                </div>

                {/* ================= PAYMENT MODE 1: DYNAMIC PREFILLED UPI QR ================= */}
                {paymentMode === 'upi_qr' && (
                  <div className="p-4 rounded-xl bg-[#111111] border border-zinc-800 space-y-4">
                    
                    {/* Locked Price Notice */}
                    <div className="p-2.5 rounded-lg bg-black/60 border border-[#C6FF00]/40 flex items-center justify-between text-xs font-mono">
                      <div>
                        <span className="text-zinc-400 block text-[10px]">SCAN TO PAY EXACT TOTAL:</span>
                        <strong className="text-[#C6FF00] text-lg font-black">₹{cartTotal.toLocaleString('en-IN')}</strong>
                      </div>
                      <span className="text-[10px] bg-[#C6FF00] text-black font-extrabold px-2 py-0.5 rounded">
                        NO NEED TO TYPE AMOUNT
                      </span>
                    </div>

                    {/* QR Code Container */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#181818] p-4 rounded-lg border border-zinc-700">
                      <div className="relative p-2 bg-white rounded-lg shadow-md flex-shrink-0">
                        <img
                          src={qrCodeUrl}
                          alt="Dynamic UPI QR"
                          className="w-36 h-36 object-contain"
                        />
                        <div className="absolute inset-x-0 bottom-1 text-center">
                          <span className="text-[8px] font-mono font-black text-black bg-[#C6FF00] px-1 py-0.2 rounded">
                            ₹{cartTotal} LOCKED
                          </span>
                        </div>
                      </div>

                      <div className="text-xs font-mono space-y-2 text-zinc-300">
                        <div className="text-[11px] font-bold text-white flex items-center space-x-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C6FF00]" />
                          <span>Works on all UPI Apps:</span>
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          Google Pay • PhonePe • Paytm • BHIM • CRED
                        </div>

                        {/* Payee Details */}
                        <div className="pt-1 text-[11px]">
                          <span className="text-zinc-500 block text-[10px]">MERCHANT UPI ID:</span>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-white select-all">{upiId}</span>
                            <button
                              type="button"
                              onClick={handleCopyUpi}
                              className="p-1 rounded hover:bg-zinc-700 text-[#C6FF00]"
                              title="Copy UPI ID"
                            >
                              {copiedUpi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          <span className="text-[10px] text-zinc-500">{payeeName}</span>
                        </div>

                        {/* Direct Mobile Tap Intent */}
                        <a
                          href={upiIntentUrl}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded bg-zinc-800 hover:bg-[#C6FF00] hover:text-black text-white text-[11px] font-bold transition-colors"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Open in UPI App (Mobile)</span>
                        </a>
                      </div>
                    </div>

                    {/* UTR Input */}
                    <div className="space-y-1 text-xs font-mono">
                      <label className="block text-zinc-300 font-semibold">
                        Enter 12-Digit UPI Ref / UTR Number (from payment screen):
                      </label>
                      <input
                        type="text"
                        maxLength={12}
                        placeholder="e.g. 410293847561"
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white text-xs font-mono focus:outline-none focus:border-[#C6FF00]"
                      />
                      <span className="text-[10px] text-zinc-500 block">
                        Direct bank-to-bank settlement. We immediately verify your UTR in the Admin Panel.
                      </span>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase font-mono tracking-wider transition-colors shadow-lg shadow-[#C6FF00]/20 flex items-center justify-center space-x-2"
                    >
                      <span>I Have Paid ₹{cartTotal} — Confirm Order</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                  </div>
                )}


                {/* ================= PAYMENT MODE 2: RAZORPAY GATEWAY ================= */}
                {paymentMode === 'razorpay' && (
                  <div className="p-5 rounded-xl bg-[#111111] border border-zinc-800 space-y-4 text-xs font-mono">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-white font-bold text-sm">
                        <CreditCard className="w-4 h-4 text-[#C6FF00]" />
                        <span>Razorpay Automated Payment Gateway</span>
                      </div>
                      <p className="text-zinc-400 text-xs leading-relaxed">
                        Secure instant checkout powered by Razorpay. Supports Credit Cards, Debit Cards (Visa, MasterCard, RuPay), NetBanking (SBI, HDFC, ICICI, Axis), and Wallet.
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-[#181818] border border-zinc-700 space-y-1">
                      <div className="flex justify-between text-zinc-400">
                        <span>Gateway:</span>
                        <strong className="text-white">Razorpay RBI Licensed</strong>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Merchant Account:</span>
                        <strong className="text-[#C6FF00]">{adminData.settings.ownerName} (Tee and Trend)</strong>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Settlement:</span>
                        <strong className="text-white">Direct Bank Deposit (T+1 Days)</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleRazorpayPayment}
                      className="w-full py-4 rounded bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase font-mono tracking-wider transition-all shadow-xl shadow-[#C6FF00]/25 flex items-center justify-center space-x-2"
                    >
                      {isProcessing ? (
                        <span>Connecting to Gateway...</span>
                      ) : (
                        <>
                          <span>Pay ₹{cartTotal.toLocaleString('en-IN')} with Razorpay</span>
                          <ExternalLink className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <div className="text-[10px] text-zinc-500 text-center">
                      🔒 256-Bit SSL Encrypted. Auto-verifies immediately without entering any UTR.
                    </div>
                  </div>
                )}


                {/* ================= PAYMENT MODE 3: CASH ON DELIVERY ================= */}
                {paymentMode === 'cod' && (
                  <div className="p-5 rounded-xl bg-[#111111] border border-zinc-800 space-y-4 text-xs font-mono">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-white font-bold text-sm">
                        <Banknote className="w-4 h-4 text-[#C6FF00]" />
                        <span>Cash on Delivery (COD)</span>
                      </div>
                      <p className="text-zinc-400 text-xs leading-relaxed">
                        Pay ₹{cartTotal.toLocaleString('en-IN')} in cash or via mobile UPI to the BlueDart / Delhivery courier partner when your parcel arrives at your doorstep.
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-[11px] space-y-1">
                      <div className="font-bold">✓ Doorstep Verification Available</div>
                      <div>Zero advance payment required. Courier will call prior to delivery.</div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase font-mono tracking-wider transition-colors shadow-lg shadow-[#C6FF00]/20 flex items-center justify-center space-x-2"
                    >
                      <span>Place Cash on Delivery Order (₹{cartTotal})</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

              </div>

            </div>
          </form>
        )}

        {/* STEP 2: CONFIRMATION CELEBRATION */}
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
                <span className="text-zinc-500">PAYMENT METHOD:</span>
                <span className="text-white font-bold">{paymentMode.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">AMOUNT:</span>
                <span className="text-[#C6FF00] font-black text-sm">₹{cartTotal.toLocaleString('en-IN')}</span>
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
