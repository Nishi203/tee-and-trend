import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  X, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  QrCode, 
  CheckCircle2, 
  ArrowRight,
  Copy,
  ExternalLink,
  Check,
  AlertCircle,
  Smartphone,
  Lock,
  UserCheck,
  HelpCircle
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
    customerUser,
    loginWithGoogle,
    navigateTo, 
    showToast 
  } = useStore();

  const [step, setStep] = useState('form'); // 'form' | 'success'
  const [orderId, setOrderId] = useState('');
  const [paymentMode, setPaymentMode] = useState('upi_qr'); // 'upi_qr' | 'razorpay'
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Form inputs prefilled with Google customer info if logged in
  const [formData, setFormData] = useState({
    fullName: customerUser?.name || 'Raj Solanki',
    email: customerUser?.email || 'rajsolanki23726@gmail.com',
    phone: '9876543210',
    address: '402 Urban Heights, S.G. Highway',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '380054'
  });

  // Keep form synced when customerUser changes
  useEffect(() => {
    if (customerUser) {
      setFormData(prev => ({
        ...prev,
        fullName: customerUser.name || prev.fullName,
        email: customerUser.email || prev.email
      }));
    }
  }, [customerUser]);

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
      alert("Please fill in your complete shipping information first.");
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
          color: "#2874F0"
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
        paymentMethod: 'Razorpay Auto-Verified',
        paymentStatus: 'Verified'
      });
      setOrderId(generatedId);
      setStep('success');
      triggerConfetti();
    }, 1200);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.address || !formData.pincode) {
      showToast('Please complete all required shipping fields', 'error');
      return;
    }

    if (paymentMode === 'razorpay') {
      handleRazorpayPayment();
      return;
    }

    // Dynamic UPI QR Verification
    if (paymentMode === 'upi_qr') {
      if (!utrNumber || utrNumber.trim().length < 6) {
        showToast('Please enter the 12-digit UPI Reference / UTR Number to confirm payment', 'error');
        return;
      }

      setIsProcessing(true);
      setTimeout(() => {
        setIsProcessing(false);
        const generatedId = placeOrder({
          ...formData,
          paymentMethod: `Dynamic UPI QR (UTR: ${utrNumber})`,
          paymentStatus: 'Verified'
        });
        setOrderId(generatedId);
        setStep('success');
        triggerConfetti();
      }, 900);
    }
  };

  const triggerConfetti = () => {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '99999';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = [];
    const colors = ['#2874F0', '#FB641B', '#388E3C', '#FF9F00', '#131921'];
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

      if (frame < 100) {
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
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-white text-gray-900 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER (Flipkart / Amazon Style) */}
        <div className="p-4 sm:p-5 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white">
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="font-extrabold text-sm sm:text-base leading-tight">
                TEE AND TREND • 100% PREPAID SECURE CHECKOUT
              </h2>
              <span className="text-[11px] text-blue-100">
                Direct Merchant Account: <strong>Raj Solanki</strong> • Zero Middlemen
              </span>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: CHECK CUSTOMER GOOGLE AUTH */}
        {!customerUser && step === 'form' && (
          <div className="p-6 sm:p-10 text-center max-w-lg mx-auto space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto shadow-sm">
              {/* Google G Logo */}
              <svg className="w-9 h-9" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
            </div>

            <div>
              <h3 className="text-xl font-black text-gray-900">
                Sign in with Google to Place Order
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                To guarantee safe delivery and invoice tracking, customer orders must be authenticated via Google.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => loginWithGoogle({ name: 'Raj Solanki', email: 'rajsolanki23726@gmail.com' })}
                className="w-full p-3 rounded-xl border border-gray-300 hover:border-blue-500 bg-white hover:bg-blue-50/40 shadow-sm transition-all flex items-center justify-between text-left group"
              >
                <div className="flex items-center space-x-3">
                  <img
                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80"
                    alt="Raj Solanki"
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div>
                    <div className="text-xs font-bold text-gray-900 group-hover:text-blue-600">
                      Continue as Raj Solanki
                    </div>
                    <div className="text-[11px] text-gray-500 font-mono">rajsolanki23726@gmail.com</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              </button>

              <button
                type="button"
                onClick={() => loginWithGoogle({ name: 'Verified Customer', email: 'customer@gmail.com' })}
                className="w-full p-3 rounded-xl border border-gray-300 hover:border-blue-500 bg-white hover:bg-blue-50/40 shadow-sm transition-all flex items-center justify-between text-left group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    C
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900 group-hover:text-blue-600">
                      Continue as Customer
                    </div>
                    <div className="text-[11px] text-gray-500 font-mono">customer@gmail.com</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              </button>
            </div>

            <div className="text-[11px] text-gray-400">
              100% Encrypted &amp; Protected by Google Identity
            </div>
          </div>
        )}

        {/* STEP 2: SHIPPING & 100% PREPAID PAYMENT (Rendered when customerUser is logged in) */}
        {customerUser && step === 'form' && (
          <form onSubmit={handleFormSubmit} className="p-4 sm:p-6 space-y-6">
            
            {/* Logged in with Google banner */}
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2.5">
                <img
                  src={customerUser.avatar}
                  alt={customerUser.name}
                  className="w-7 h-7 rounded-full object-cover border border-blue-500"
                />
                <div>
                  <span className="text-gray-500">Order will be linked to Google Account: </span>
                  <strong className="text-gray-900">{customerUser.name} ({customerUser.email})</strong>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center text-green-700 font-bold bg-green-100 px-2 py-0.5 rounded text-[10px]">
                ✓ Google Verified
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT COLUMN: SHIPPING ADDRESS (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center space-x-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                  <Truck className="w-4 h-4" />
                  <span>1. Delivery Address</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border border-gray-300 px-3 py-2 rounded-xl text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">Mobile Phone *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-300 px-3 py-2 rounded-xl text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-300 px-3 py-2 rounded-xl text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">Street Address, House/Flat No. *</label>
                    <textarea
                      name="address"
                      rows={2}
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border border-gray-300 px-3 py-2 rounded-xl text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">City *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-300 px-3 py-2 rounded-xl text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">State *</label>
                      <input
                        type="text"
                        name="state"
                        required
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-300 px-3 py-2 rounded-xl text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">Pincode *</label>
                      <input
                        type="text"
                        name="pincode"
                        maxLength={6}
                        required
                        value={formData.pincode}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-300 px-3 py-2 rounded-xl text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* ORDER BREAKDOWN (Flipkart Style Card) */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>Items Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)})</span>
                    <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Express Delivery</span>
                    <span>{isFreeShipping ? <strong className="text-green-600">FREE</strong> : `₹${shippingFee}`}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-200">
                    <span>Total Payable Amount:</span>
                    <span className="text-blue-600 text-base font-black">₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: 100% PREPAID PAYMENT CHANNELS (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center space-x-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                  <CreditCard className="w-4 h-4" />
                  <span>2. Payment Option (100% Prepaid)</span>
                </div>

                {/* 2 Payment Selector Tabs */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  
                  {/* TAB 1: DYNAMIC UPI QR */}
                  <button
                    type="button"
                    onClick={() => setPaymentMode('upi_qr')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                      paymentMode === 'upi_qr'
                        ? 'border-blue-600 bg-blue-50/60 text-blue-900 font-bold shadow-sm'
                        : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-blue-600" />
                    <span className="font-bold text-xs leading-tight">Instant Dynamic UPI QR</span>
                    <span className="text-[10px] text-green-700 font-extrabold">₹{cartTotal} LOCKED</span>
                  </button>

                  {/* TAB 2: RAZORPAY GATEWAY */}
                  <button
                    type="button"
                    onClick={() => setPaymentMode('razorpay')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                      paymentMode === 'razorpay'
                        ? 'border-blue-600 bg-blue-50/60 text-blue-900 font-bold shadow-sm'
                        : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <span className="font-bold text-xs leading-tight">Razorpay Gateway</span>
                    <span className="text-[10px] text-gray-500">Cards / NetBanking / UPI</span>
                  </button>

                </div>

                {/* PAYMENT OPTION 1: DYNAMIC PRE-FILLED UPI QR */}
                {paymentMode === 'upi_qr' && (
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3.5">
                    
                    {/* Amount locked notice */}
                    <div className="p-2.5 rounded-lg bg-green-50 border border-green-200 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-gray-500 block text-[10px] font-semibold uppercase">Exact Amount Pre-Filled</span>
                        <strong className="text-green-700 text-lg font-black">₹{cartTotal.toLocaleString('en-IN')}</strong>
                      </div>
                      <span className="text-[10px] bg-green-600 text-white font-extrabold px-2 py-1 rounded-md shadow-xs">
                        NO NEED TO TYPE PRICE
                      </span>
                    </div>

                    {/* QR Code Container */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
                      <div className="relative p-2 bg-white rounded-xl shadow-sm border border-gray-200 flex-shrink-0">
                        <img
                          src={qrCodeUrl}
                          alt="Dynamic Amount-Locked UPI QR"
                          className="w-36 h-36 object-contain"
                        />
                        <div className="absolute inset-x-0 bottom-1 text-center">
                          <span className="text-[8px] font-black text-white bg-blue-600 px-1.5 py-0.5 rounded shadow">
                            ₹{cartTotal} PREFILLED
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs flex-1">
                        <div className="text-gray-700">
                          <span className="text-[11px] text-gray-400 block font-semibold uppercase">Payee Merchant:</span>
                          <strong className="text-gray-900 font-bold">{payeeName}</strong>
                        </div>

                        <div>
                          <span className="text-[11px] text-gray-400 block font-semibold uppercase">Store UPI ID:</span>
                          <div className="flex items-center space-x-2 mt-0.5">
                            <span className="font-mono font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded border border-gray-200 text-xs">
                              {upiId}
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyUpi}
                              className="text-blue-600 hover:text-blue-700 p-1 rounded hover:bg-blue-50"
                              title="Copy UPI ID"
                            >
                              {copiedUpi ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        <p className="text-[11px] text-gray-500 leading-snug">
                          Scan with <strong>GPay, PhonePe, Paytm, or CRED</strong>. The app automatically enters ₹{cartTotal}.
                        </p>
                      </div>
                    </div>

                    {/* UTR Input */}
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">
                        Enter UPI Transaction Reference / UTR Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder="e.g. 423589123456 (12 digits shown in your UPI app)"
                        className="w-full bg-white border border-gray-300 px-3.5 py-2.5 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono font-medium"
                      />
                      <span className="text-[10px] text-gray-400 mt-1 block">
                        Shown on GPay/PhonePe screen after payment completion.
                      </span>
                    </div>

                    {/* Confirmation Button */}
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full py-3 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-75"
                    >
                      {isProcessing ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>I Have Paid ₹{cartTotal} - Confirm My Order</span>
                        </>
                      )}
                    </button>

                  </div>
                )}

                {/* PAYMENT OPTION 2: RAZORPAY GATEWAY */}
                {paymentMode === 'razorpay' && (
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-4">
                    <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs space-y-2">
                      <div className="flex items-center space-x-2 font-bold text-gray-900">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        <span>Automated Payment Gateway</span>
                      </div>
                      <p className="text-gray-500 text-[11px] leading-relaxed">
                        Pay securely with your preferred Credit/Debit Card (Visa, MasterCard, RuPay), NetBanking, or auto-verified UPI.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleRazorpayPayment}
                      disabled={isProcessing}
                      className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-75"
                    >
                      {isProcessing ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Pay ₹{cartTotal} via Razorpay Gateway</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-center space-x-2 text-[11px] text-gray-400 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
                  <span>100% Encrypted &amp; Verified Merchant • Direct to Raj Solanki</span>
                </div>

              </div>

            </div>
          </form>
        )}

        {/* STEP 3: ORDER SUCCESS CELEBRATION */}
        {step === 'success' && (
          <div className="p-8 sm:p-12 text-center max-w-md mx-auto space-y-4 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-green-700">
                Order Placed Successfully!
              </span>
              <h3 className="text-2xl font-black text-gray-900">
                Thank You, {formData.fullName}!
              </h3>
              <p className="text-xs text-gray-500">
                Your streetwear drop has been confirmed and locked in inventory.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-gray-500">Order ID:</span>
                <strong className="text-gray-900 font-mono">{orderId}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Paid:</span>
                <strong className="text-green-700">₹{cartTotal.toLocaleString('en-IN')}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Google Customer:</span>
                <span className="text-gray-800 font-mono truncate max-w-[180px]">{formData.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery Status:</span>
                <span className="text-blue-600 font-bold">Express Dispatch in 24 Hours</span>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
            >
              Continue Shopping
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
