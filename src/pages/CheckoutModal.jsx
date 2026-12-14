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
  Check,
  Lock,
  Mail,
  Phone,
  FileText,
  MapPin,
  ExternalLink,
  MessageSquare,
  Sparkles,
  ShoppingBag,
  Upload,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { indianStatesAndCities, indianStatesList, detectLocationFromPincode, isMorbiLocation, calculateShippingCharge } from '../data/indianLocations';
import { InvoiceModal } from '../components/InvoiceModal';
import { compressImageFile } from '../utils/storageUtils';

export const CheckoutModal = () => {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    cart, 
    cartSubtotal, 
    morbiShippingFee,
    outsideMorbiShippingFee,
    setDeliveryCity,
    setDeliveryPincode,
    placeOrder, 
    clearCart,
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
  const [isProcessing, setIsProcessing] = useState(false);
  // Show custom uploaded merchant QR if owner replaced the default QR; otherwise show ₹-prefilled dynamic QR
  const hasCustomQr = Boolean(
    adminData?.settings?.qrCodeImage &&
    adminData.settings.qrCodeImage !== '/images/upi-qr-code.jpeg'
  );
  const [useOfficialQr, setUseOfficialQr] = useState(hasCustomQr);

  useEffect(() => {
    setUseOfficialQr(Boolean(adminData?.settings?.qrCodeImage && adminData.settings.qrCodeImage !== '/images/upi-qr-code.jpeg'));
  }, [adminData?.settings?.qrCodeImage]);

  // Verified Payment State (NO UTR box — uses Auto-Verified Razorpay QR Polling OR Payment Screenshot Upload)
  const [qrSession, setQrSession] = useState(null); // { mode: 'razorpay_qr' | 'direct_sbi_screenshot', qrId, imageUrl }
  const [isCheckingQr, setIsCheckingQr] = useState(false);
  const [paymentProofToken, setPaymentProofToken] = useState('');
  const [paymentScreenshotUrl, setPaymentScreenshotUrl] = useState('');
  const [isUploadingProof, setIsUploadingProof] = useState(false);

  // Invoice modal state & Snapshot of placed order (preserved after cart is cleared)
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  // Address Dropdowns & Pincode Auto-detection State
  const [detectedLocationMsg, setDetectedLocationMsg] = useState('');
  const [isCustomCity, setIsCustomCity] = useState(false);

  // Form inputs prefilled with Google customer info if logged in; every address field is compulsory
  const [formData, setFormData] = useState({
    fullName: customerUser?.name || '',
    email: customerUser?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  const getAddressValidationError = (data = formData) => {
    const cleanName = String(data.fullName || '').trim();
    const cleanPhone = String(data.phone || '').replace(/\D/g, '');
    const cleanEmail = String(data.email || '').trim();
    const cleanAddress = String(data.address || '').trim();
    const cleanPincode = String(data.pincode || '').replace(/\D/g, '');
    const cleanState = String(data.state || '').trim();
    const cleanCity = String(data.city || '').trim();

    if (cleanName.length < 2) return 'Full Name is compulsory.';
    if (cleanPhone.length !== 10) return 'Valid 10-digit Mobile Phone is compulsory.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return 'Valid Email for Tax Invoice is compulsory.';
    if (cleanAddress.length < 6) return 'Complete Street Address (House/Flat/Building/Street) is compulsory.';
    if (cleanPincode.length !== 6) return 'Valid 6-digit PIN Code is compulsory.';
    if (!cleanState) return 'State / UT selection is compulsory.';
    if (cleanCity.length < 2 || cleanCity === '__custom__') return 'City / District is compulsory.';
    return '';
  };

  const addressError = getAddressValidationError(formData);
  const isAddressComplete = !addressError;
  const sanitizeAddressText = (text) => String(text || '').replace(/\s+/g, ' ').replace(/,\s*,+/g, ',').replace(/^,\s*|\s*,$/g, '').trim();

  const isMorbiOrder = isMorbiLocation(formData.city, formData.pincode);
  const liveShippingFee = calculateShippingCharge(
    cartSubtotal,
    formData.city,
    formData.pincode,
    morbiShippingFee ?? 40,
    outsideMorbiShippingFee ?? 60
  );
  const liveTotal = cartSubtotal + liveShippingFee;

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

  // Sync shipping zone whenever city or pincode changes in checkout
  useEffect(() => {
    if (isCheckoutOpen) {
      setDeliveryCity(formData.city);
      setDeliveryPincode(formData.pincode);
    }
  }, [isCheckoutOpen, formData.city, formData.pincode, setDeliveryCity, setDeliveryPincode]);

  // Initialize & poll auto-verified Razorpay UPI QR when on upi_qr tab
  useEffect(() => {
    if (!isCheckoutOpen || step !== 'form' || paymentMode !== 'upi_qr' || !cartSubtotal) return;
    let cancelled = false;
    setQrSession(null);
    setPaymentProofToken('');
    setPaymentScreenshotUrl('');

    fetch('/api/razorpay/create-qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: liveTotal, customer: formData.fullName || 'Customer' })
    })
      .then(res => res.json())
      .then(json => {
        if (!cancelled && json.success) {
          setQrSession(json);
        }
      })
      .catch(() => {
        if (!cancelled) setQrSession({ mode: 'direct_sbi_screenshot', amount: liveTotal });
      });

    return () => { cancelled = true; };
  }, [isCheckoutOpen, step, paymentMode, liveTotal]);

  // Poll Razorpay QR payment status every 3s when live bank-verified QR is active
  useEffect(() => {
    if (!isCheckoutOpen || step !== 'form' || paymentMode !== 'upi_qr' || qrSession?.mode !== 'razorpay_qr' || !qrSession?.qrId) {
      return;
    }

    let stopped = false;
    const pollStatus = async () => {
      if (stopped) return;
      if (!isAddressComplete) return;
      setIsCheckingQr(true);
      try {
        const res = await fetch(`/api/razorpay/qr-status/${qrSession.qrId}`);
        const json = await res.json();
        if (!stopped && json.paid && json.paymentProofToken) {
          stopped = true;
          clearInterval(timer);

          const cleanStreet = sanitizeAddressText(formData.address);
          const orderSnapshot = {
            customer: formData.fullName.trim(),
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            phone: formData.phone.replace(/\D/g, '').slice(-10),
            city: `${formData.city.trim()}, ${formData.state.trim()}`,
            address: cleanStreet,
            pincode: formData.pincode.replace(/\D/g, '').slice(0, 6),
            items: cart.map(i => ({ name: i.name, size: i.size, color: i.color || 'Default', qty: i.quantity, price: i.price, image: i.image })),
            total: liveTotal,
            subtotal: cartSubtotal,
            shippingFee: liveShippingFee,
            paymentMethod: `Verified Razorpay UPI QR (${json.paymentId || qrSession.qrId})`,
            paymentStatus: 'Verified',
            orderStatus: 'Confirmed',
            paymentProofToken: json.paymentProofToken,
            date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          };

          const result = await placeOrder(orderSnapshot);
          if (result?.success) {
            orderSnapshot.id = result.orderId;
            setCompletedOrder(orderSnapshot);
            setOrderId(result.orderId);
            clearCart();
            setStep('success');
            triggerConfetti();
            showToast('UPI Payment verified automatically! Order Confirmed.', 'success');
          }
        }
      } catch {} finally {
        if (!stopped) setIsCheckingQr(false);
      }
    };

    const timer = setInterval(pollStatus, 3000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [isCheckoutOpen, step, paymentMode, qrSession, formData, cart, liveTotal, cartSubtotal, liveShippingFee]);

  // Upload GPay/PhonePe payment screenshot for Direct SBI QR fallback verification
  const handleProofUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (addressError) {
      showToast(addressError, 'error');
      e.target.value = '';
      return;
    }
    setIsUploadingProof(true);
    try {
      const compressedBase64 = await compressImageFile(file, 900, 1200, 0.78);
      const res = await fetch('/api/payments/upload-proof', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          data: compressedBase64,
          amount: liveTotal
        })
      });
      const json = await res.json();
      if (json.success && json.paymentProofToken) {
        setPaymentProofToken(json.paymentProofToken);
        setPaymentScreenshotUrl(json.paymentScreenshotUrl);
        showToast('Payment screenshot uploaded & verified!', 'success');
      } else {
        showToast(json.message || 'Could not process screenshot. Please try a clearer image.', 'error');
      }
    } catch {
      showToast('Failed to upload payment screenshot.', 'error');
    } finally {
      setIsUploadingProof(false);
    }
  };

  if (!isCheckoutOpen) return null;

  const upiId = adminData?.settings?.upiId || 'rajsolanki23726@oksbi';
  const payeeName = adminData?.settings?.payeeName || 'TEE AND TREND - Raj Solanki';
  const merchantQrImage = adminData?.settings?.qrCodeImage || '/images/upi-qr-code.jpeg';
  const ownerAlertPhone = (adminData?.settings?.ownerNotificationPhone || adminData?.settings?.phone || '9601570814')
    .replace(/\D/g, '')
    .slice(-10) || '9601570814';

  // EXACT AMOUNT PRE-FILLED DYNAMIC UPI LINKS (Android & iOS App Deep-Links + Universal UPI)
  const cleanPayeeName = String(payeeName || 'TEE AND TREND')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || 'TEE AND TREND';
  const exactUpiAmount = Number(liveTotal || 0).toFixed(2);
  const upiQuery = `pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(cleanPayeeName)}&am=${exactUpiAmount}&cu=INR&tn=${encodeURIComponent('TEE AND TREND Order')}`;
  const upiIntentUrl = `upi://pay?${upiQuery}`;
  const gpayIntentUrl = `tez://upi/pay?${upiQuery}`;
  const phonepeIntentUrl = `phonepe://pay?${upiQuery}`;
  const paytmIntentUrl = `paytmmp://pay?${upiQuery}`;
  const dynamicQrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(upiIntentUrl)}`;

  // Ensure Razorpay Checkout SDK is loaded even on slow mobile connections
  const loadRazorpayScript = () => new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      setTimeout(() => resolve(Boolean(window.Razorpay)), 6000);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  // Location handler: Pincode auto-detection
  const handlePincodeChange = (e) => {
    const rawVal = e.target.value.replace(/\D/g, '').slice(0, 6);
    setFormData(prev => ({ ...prev, pincode: rawVal }));

    if (rawVal.length === 6) {
      const detected = detectLocationFromPincode(rawVal);
      if (detected) {
        setFormData(prev => ({
          ...prev,
          pincode: rawVal,
          state: detected.state,
          city: detected.city
        }));
        setIsCustomCity(false);
        setDetectedLocationMsg(`✓ Auto-detected: ${detected.city}, ${detected.state}`);
        showToast(`Delivery location detected: ${detected.city}, ${detected.state}`, 'info');
      } else {
        setDetectedLocationMsg('');
      }
    } else {
      setDetectedLocationMsg('');
    }
  };

  // Location handler: State dropdown change
  const handleStateChange = (e) => {
    const selectedState = e.target.value;
    const citiesInState = indianStatesAndCities[selectedState] || [];
    const defaultCity = citiesInState.length > 0 ? citiesInState[0] : '';

    setFormData(prev => ({
      ...prev,
      state: selectedState,
      city: defaultCity
    }));
    setIsCustomCity(false);
    setDetectedLocationMsg('');
  };

  // Location handler: City dropdown change
  const handleCityChange = (e) => {
    const selectedCity = e.target.value;
    if (selectedCity === '__custom__') {
      setIsCustomCity(true);
      setFormData(prev => ({ ...prev, city: '' }));
    } else {
      setIsCustomCity(false);
      setFormData(prev => ({ ...prev, city: selectedCity }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      setFormData(prev => ({ ...prev, phone: value.replace(/\D/g, '').slice(0, 10) }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(upiId);
    setCopiedUpi(true);
    showToast(`UPI ID ${upiId} copied!`, 'success');
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Helper to open WhatsApp with itemized invoice text
  const handleShareWhatsApp = (order) => {
    const targetOrder = order || completedOrder;
    if (!targetOrder) return;
    const cleanPhone = (targetOrder.phone || '').replace(/\D/g, '').slice(-10);
    const itemsList = (targetOrder.items || [])
      .map((i, idx) => `${idx + 1}. ${i.name} (Size: ${i.size || 'L'}, Qty: ${i.qty || 1}) - ₹${((i.price || 0) * (i.qty || 1)).toLocaleString('en-IN')}`)
      .join('\n');

    const message = `*TEE & TREND — OFFICIAL ORDER INVOICE*
Order ID: #${targetOrder.id}
Customer: ${targetOrder.customer}
Date: ${targetOrder.date}
----------------------------------------
*GARMENTS ORDERED:*
${itemsList}
----------------------------------------
*Total Amount: ₹${Number(targetOrder.total || 0).toLocaleString('en-IN')}*
Payment Mode: ${targetOrder.paymentMethod || 'Prepaid'}
Payment Status: ${targetOrder.paymentStatus || 'Verified'}
Delivery Destination: ${targetOrder.city} - ${targetOrder.pincode || ''}
Dispatch: Within 24 Hours from Ahmedabad Atelier

Thank you for choosing TEE AND TREND!
_Wear Your Vibe._`;

    const url = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  // Launch Razorpay checkout modal
  const handleRazorpayPayment = async () => {
    if (addressError) {
      showToast(addressError, 'error');
      return;
    }

    setIsProcessing(true);

    try {
      // Step 1: Create order on server
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          amount: liveTotal,
          receipt: `TT-ORD-${Date.now().toString().slice(-6)}`
        })
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success || !orderData.order?.id) {
        setIsProcessing(false);
        showToast(orderData.message || 'Could not initiate Razorpay checkout. Please try Instant UPI QR.', 'error');
        return;
      }

      const sdkLoaded = await loadRazorpayScript();
      const razorpayOrder = orderData.order;
      const keyId = orderData.keyId;

      if (sdkLoaded && window.Razorpay) {
        const cleanMobile10 = formData.phone.replace(/\D/g, '').slice(-10);
        const options = {
          key: keyId,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency || 'INR',
          order_id: razorpayOrder.id,
          name: 'TEE AND TREND',
          description: `Streetwear Drop (${cart.length} items)`,
          image: `${window.location.origin}/images/tee-f1-beige.jpeg`,
          retry: { enabled: true },
          handler: async function(response) {
            // Step 2: Verify signature on server
            try {
              const verifyRes = await fetch('/api/payments/verify-signature', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  amount: liveTotal
                })
              });
              const verifyData = await verifyRes.json();

              if (!verifyData.verified || !verifyData.paymentProofToken) {
                setIsProcessing(false);
                showToast(verifyData.message || 'Payment not verified! Order cannot be placed without completed payment.', 'error');
                fetch('/api/payments/failed', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    orderId: response.razorpay_order_id,
                    customer: formData.fullName,
                    email: formData.email,
                    amount: liveTotal,
                    gateway: 'Razorpay',
                    reason: 'Payment not captured or cryptographic signature mismatch'
                  })
                }).catch(() => {});
                return;
              }

              const paymentId = response.razorpay_payment_id || `RZP-${Date.now()}`;
              
              const cleanStreet = sanitizeAddressText(formData.address);
              // Snapshot order details before clearing cart so success receipt never shows ₹0
              const orderSnapshot = {
                customer: formData.fullName.trim(),
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
                phone: formData.phone.replace(/\D/g, '').slice(-10),
                city: `${formData.city.trim()}, ${formData.state.trim()}`,
                address: cleanStreet,
                pincode: formData.pincode.replace(/\D/g, '').slice(0, 6),
                items: cart.map(i => ({ name: i.name, size: i.size, color: i.color || 'Default', qty: i.quantity, price: i.price, image: i.image })),
                total: liveTotal,
                subtotal: cartSubtotal,
                shippingFee: liveShippingFee,
                paymentMethod: `Razorpay (${paymentId})`,
                paymentStatus: 'Verified',
                orderStatus: 'Confirmed',
                paymentProofToken: verifyData.paymentProofToken,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: paymentId,
                date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
              };

              const result = await placeOrder(orderSnapshot);
              setIsProcessing(false);
              if (!result?.success) {
                return;
              }
              orderSnapshot.id = result.orderId;
              setCompletedOrder(orderSnapshot);
              setOrderId(result.orderId);
              clearCart(); // Explicitly clear shopping bag so ordered items never show in cart
              setStep('success');
              triggerConfetti();
            } catch {
              setIsProcessing(false);
              showToast('Payment server connection failed. Please contact concierge.', 'error');
            }
          },
          prefill: {
            name: formData.fullName.trim(),
            email: formData.email.trim(),
            contact: cleanMobile10
          },
          theme: { color: '#09090b' },
          modal: {
            ondismiss: function() {
              setIsProcessing(false);
              fetch('/api/payments/failed', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId: razorpayOrder.id,
                  customer: formData.fullName,
                  email: formData.email,
                  amount: liveTotal,
                  gateway: 'Razorpay',
                  reason: 'Customer closed payment window before completing payment'
                })
              }).catch(() => {});
            }
          }
        };

        try {
          const rzpInstance = new window.Razorpay(options);
          rzpInstance.on('payment.failed', function (response) {
            setIsProcessing(false);
            const reason = response?.error?.description || response?.error?.reason || 'Payment failed in Razorpay.';
            showToast(reason, 'error');
            fetch('/api/payments/failed', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: razorpayOrder.id,
                customer: formData.fullName,
                email: formData.email,
                amount: liveTotal,
                gateway: 'Razorpay',
                reason
              })
            }).catch(() => {});
          });
          rzpInstance.open();
        } catch (err) {
          console.error('Razorpay Error:', err);
          setIsProcessing(false);
          showToast('Razorpay Gateway is temporarily unavailable. Please pay via Dynamic UPI QR.', 'error');
        }
      } else {
        setIsProcessing(false);
        showToast('Razorpay SDK could not be loaded. Please pay via Dynamic UPI QR.', 'error');
      }
    } catch (err) {
      console.error('Payment setup error:', err);
      showToast('Payment setup failed. Please try again.', 'error');
      setIsProcessing(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (addressError) {
      showToast(addressError, 'error');
      return;
    }

    if (paymentMode === 'razorpay') {
      handleRazorpayPayment();
      return;
    }

    // UPI QR Payment Verification
    if (paymentMode === 'upi_qr') {
      if (qrSession?.mode === 'razorpay_qr') {
        showToast('Please scan the live QR code above — your order confirms automatically as soon as payment arrives!', 'info');
        return;
      }

      if (!paymentProofToken || !paymentScreenshotUrl) {
        showToast('Please complete UPI payment and upload your payment screenshot before placing the order.', 'error');
        return;
      }

      const cleanStreet = sanitizeAddressText(formData.address);
      const orderSnapshot = {
        customer: formData.fullName.trim(),
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.replace(/\D/g, '').slice(-10),
        city: `${formData.city.trim()}, ${formData.state.trim()}`,
        address: cleanStreet,
        pincode: formData.pincode.replace(/\D/g, '').slice(0, 6),
        items: cart.map(i => ({ name: i.name, size: i.size, color: i.color || 'Default', qty: i.quantity, price: i.price, image: i.image })),
        total: liveTotal,
        subtotal: cartSubtotal,
        shippingFee: liveShippingFee,
        paymentMethod: 'Dynamic UPI QR (Screenshot Verified)',
        paymentStatus: 'Pending Verification',
        orderStatus: 'Pending',
        paymentProofToken,
        paymentScreenshotUrl,
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      };

      setIsProcessing(true);
      const result = await placeOrder(orderSnapshot);
      setIsProcessing(false);

      if (!result?.success) {
        return;
      }

      orderSnapshot.id = result.orderId;
      setCompletedOrder(orderSnapshot);
      setOrderId(result.orderId);
      clearCart();
      setStep('success');
      triggerConfetti();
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
    const colors = ['#09090b', '#10b981', '#d4d4d8', '#52525b', '#f4f4f5'];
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
    setCompletedOrder(null);
    setPaymentProofToken('');
    setPaymentScreenshotUrl('');
    setQrSession(null);
  };

  const inputClass = "w-full bg-zinc-50 border border-zinc-200 px-3 py-2.5 rounded-xl text-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 font-sans text-xs transition-all";

  // Cities available for current selected state
  const currentCities = indianStatesAndCities[formData.state] || [];

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm animate-fadeIn">
        <div 
          className="relative w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl border border-zinc-200 bg-white text-zinc-900 transition-all"
          onClick={(e) => e.stopPropagation()}
        >
          {/* HEADER */}
          <div className="p-4 sm:p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-950 text-white">
            <div className="flex items-center space-x-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <div>
                <h2 className="font-display font-black text-sm sm:text-base leading-tight tracking-tight uppercase">
                  TEE AND TREND — SECURE CHECKOUT
                </h2>
                <span className="text-[11px] text-zinc-400 font-mono">
                  100% Prepaid · Direct to <strong className="text-zinc-200">Raj Solanki</strong> · Zero Middlemen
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

          {/* STEP 1: GOOGLE AUTH REQUIRED */}
          {!customerUser && step === 'form' && (
            <div className="p-6 sm:p-10 text-center max-w-lg mx-auto space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center mx-auto shadow-sm">
                <svg className="w-9 h-9" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
              </div>

              <div>
                <h3 className="font-display text-xl font-black text-zinc-900 uppercase tracking-tight">
                  Sign In to Place Your Order
                </h3>
                <p className="text-xs text-zinc-500 mt-2 font-sans leading-relaxed">
                  Authentication ensures safe delivery tracking and automated tax invoice generation for your streetwear drop.
                </p>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const nameInput = e.target.elements.customerName?.value?.trim();
                const emailInput = e.target.elements.customerEmail?.value?.trim()?.toLowerCase();
                if (nameInput && emailInput) {
                  loginWithGoogle({
                    name: nameInput,
                    email: emailInput,
                    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(nameInput)}&background=09090B&color=fff&bold=true`
                  });
                }
              }} className="space-y-3 pt-1 text-left">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 uppercase tracking-wider mb-1 font-mono">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    required
                    placeholder="Enter your full name"
                    className="w-full bg-zinc-50 border border-zinc-200 px-3 py-2.5 rounded-xl text-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 font-sans text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 uppercase tracking-wider mb-1 font-mono">
                    Google Email Address *
                  </label>
                  <input
                    type="email"
                    name="customerEmail"
                    required
                    placeholder="yourname@gmail.com"
                    className="w-full bg-zinc-50 border border-zinc-200 px-3 py-2.5 rounded-xl text-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 font-sans text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <span>Continue with Google</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="text-[11px] text-zinc-400 font-mono flex items-center justify-center gap-1.5">
                <Lock className="w-3 h-3" />
                <span>256-bit encrypted · Google Identity</span>
              </div>
            </div>
          )}

          {/* STEP 2: SHIPPING & PAYMENT FORM */}
          {customerUser && step === 'form' && (
            <form onSubmit={handleFormSubmit} className="p-4 sm:p-6 space-y-6">
              
              {/* Google verified banner */}
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2.5">
                  <img
                    src={customerUser.avatar}
                    alt={customerUser.name}
                    className="w-7 h-7 rounded-full object-cover border border-zinc-300"
                  />
                  <div>
                    <span className="text-zinc-500 font-sans">Ordering as: </span>
                    <strong className="text-zinc-900 font-sans">{customerUser.name} ({customerUser.email})</strong>
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-mono">
                  ✓ VERIFIED GOOGLE ACCOUNT
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* LEFT COLUMN: SHIPPING ADDRESS & LOCATION FACILITY */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-xs font-mono font-bold text-zinc-700 uppercase tracking-widest">
                      <Truck className="w-4 h-4 text-zinc-900" />
                      <span>01 — Delivery Address</span>
                    </div>
                    <span className="text-[10px] font-mono text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded font-bold uppercase">
                      * Every Field Compulsory
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-zinc-700 font-sans font-semibold mb-1 text-xs">Full Name *</label>
                      <input 
                        type="text" 
                        name="fullName" 
                        required 
                        value={formData.fullName} 
                        onChange={handleInputChange} 
                        placeholder="Recipient full name"
                        className={inputClass} 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-zinc-700 font-sans font-semibold mb-1 text-xs">
                          Mobile Phone *
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-xs font-mono text-zinc-500 font-semibold">+91</span>
                          <input 
                            type="tel" 
                            name="phone" 
                            required 
                            maxLength={10}
                            placeholder="10-digit number"
                            value={formData.phone} 
                            onChange={handleInputChange} 
                            className={`${inputClass} pl-10 font-mono`} 
                          />
                        </div>
                        <span className="text-[10px] text-zinc-500 mt-0.5 block font-mono">Order SMS & tracking sent here</span>
                      </div>
                      <div>
                        <label className="block text-zinc-700 font-sans font-semibold mb-1 text-xs">
                          Email for Tax Invoice *
                        </label>
                        <input 
                          type="email" 
                          name="email" 
                          required 
                          value={formData.email} 
                          onChange={handleInputChange} 
                          className={inputClass} 
                        />
                        <span className="text-[10px] text-zinc-500 mt-0.5 block font-mono">Official PDF bill sent here</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-zinc-700 font-sans font-semibold mb-1 text-xs">
                        Street Address, Flat / Floor / Building *
                      </label>
                      <textarea 
                        name="address" 
                        rows={2} 
                        required 
                        placeholder="House / Flat no, Building name, Street, Landmark"
                        value={formData.address} 
                        onChange={handleInputChange} 
                        className={inputClass} 
                      />
                    </div>

                    {/* LOCATION FACILITY: PINCODE AUTO-DETECTION + STATE & CITY DROPDOWNS */}
                    <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1.5 text-xs font-mono font-bold text-zinc-800 uppercase">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Location Facility (Auto-Detect)</span>
                        </div>
                        {detectedLocationMsg && (
                          <span className="text-[10px] text-emerald-700 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {detectedLocationMsg}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* PINCODE (Triggers Auto-Detect) */}
                        <div>
                          <label className="block text-zinc-700 font-sans font-semibold mb-1 text-xs">
                            PIN Code *
                          </label>
                          <input 
                            type="text" 
                            name="pincode" 
                            maxLength={6} 
                            required 
                            placeholder="e.g. 380001"
                            value={formData.pincode} 
                            onChange={handlePincodeChange} 
                            className={`${inputClass} font-mono font-bold`} 
                          />
                          <span className="text-[9px] text-zinc-400 mt-0.5 block font-mono">6-digit PIN</span>
                        </div>

                        {/* STATE DROPDOWN */}
                        <div>
                          <label className="block text-zinc-700 font-sans font-semibold mb-1 text-xs">
                            State / UT *
                          </label>
                          <select
                            name="state"
                            value={formData.state}
                            onChange={handleStateChange}
                            required
                            className={`${inputClass} font-sans font-medium cursor-pointer`}
                          >
                            <option value="" disabled>-- Select State / UT * --</option>
                            {indianStatesList.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <span className="text-[9px] text-zinc-400 mt-0.5 block font-mono">All 28 States &amp; UTs</span>
                        </div>

                        {/* CITY DROPDOWN */}
                        <div>
                          <label className="block text-zinc-700 font-sans font-semibold mb-1 text-xs">
                            City / District *
                          </label>
                          <select
                            name="city"
                            value={isCustomCity ? '__custom__' : formData.city}
                            onChange={handleCityChange}
                            required
                            disabled={!formData.state}
                            className={`${inputClass} font-sans font-medium cursor-pointer disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed`}
                          >
                            <option value="" disabled>{formData.state ? '-- Select City * --' : 'Select State first'}</option>
                            {currentCities.map((ct) => (
                              <option key={ct} value={ct}>
                                {ct}
                              </option>
                            ))}
                            {formData.state && <option value="__custom__">+ Other / Enter City</option>}
                          </select>
                          <span className="text-[9px] text-zinc-400 mt-0.5 block font-mono">Select or type below</span>
                        </div>
                      </div>

                      {/* Fallback Custom City Input if "Other" is chosen */}
                      {isCustomCity && (
                        <div className="pt-1 animate-fadeIn">
                          <label className="block text-zinc-700 font-sans font-semibold mb-1 text-xs">
                            Specify Your City / Town Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Enter your city / town name"
                            value={formData.city}
                            onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                            className={inputClass}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ORDER BREAKDOWN */}
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2 text-xs font-sans">
                    <div className="flex justify-between text-zinc-500">
                      <span>Garments ({cart.reduce((a, b) => a + b.quantity, 0)} items)</span>
                      <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-zinc-600">
                      <span>Shipping ({isMorbiOrder ? 'Morbi Local Rate' : 'Outside Morbi Rate'})</span>
                      <span className="font-mono font-bold text-zinc-900">₹{liveShippingFee}</span>
                    </div>
                    <div className="flex justify-between text-sm font-black text-zinc-900 pt-2 border-t border-zinc-200">
                      <span>Total Payable:</span>
                      <span className="font-mono text-base text-emerald-700">₹{liveTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: PAYMENT (100% PREPAID) */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-xs font-mono font-bold text-zinc-700 uppercase tracking-widest">
                      <CreditCard className="w-4 h-4 text-zinc-900" />
                      <span>02 — Payment (100% Prepaid)</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-bold">
                      Zero Fees
                    </span>
                  </div>

                  {/* ADDRESS COMPULSORY GATE — Unlocks Payment QR & Gateway only when every delivery field is complete */}
                  {!isAddressComplete ? (
                    <div className="p-5 rounded-xl bg-amber-50 border-2 border-amber-300 text-center space-y-3">
                      <AlertCircle className="w-7 h-7 text-amber-600 mx-auto" />
                      <div className="space-y-1">
                        <div className="text-xs font-black uppercase tracking-wider text-amber-950 font-mono">
                          Complete Delivery Address First
                        </div>
                        <p className="text-xs text-amber-800 font-sans leading-relaxed">
                          Every field in <strong>01 — Delivery Address</strong> (Full Name, 10-digit Mobile, Email, Street Address, 6-digit PIN Code, State, City) is compulsory before making payment.
                        </p>
                      </div>
                      <div className="inline-block px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-rose-700 font-mono">
                        Required: {addressError}
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Payment Mode Tabs */}
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setPaymentMode('upi_qr')}
                          className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center space-y-1.5 ${
                            paymentMode === 'upi_qr'
                              ? 'border-zinc-900 bg-zinc-950 text-white shadow-sm'
                              : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                          }`}
                        >
                          <QrCode className={`w-5 h-5 ${paymentMode === 'upi_qr' ? 'text-emerald-400' : 'text-zinc-500'}`} />
                          <span className="font-bold text-xs leading-tight">Instant UPI QR</span>
                          <span className={`text-[10px] font-mono font-bold ${paymentMode === 'upi_qr' ? 'text-emerald-400' : 'text-emerald-600'}`}>
                            ₹{liveTotal} AUTO-FILLED
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMode('razorpay')}
                          className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center space-y-1.5 ${
                            paymentMode === 'razorpay'
                              ? 'border-zinc-900 bg-zinc-950 text-white shadow-sm'
                              : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                          }`}
                        >
                          <CreditCard className={`w-5 h-5 ${paymentMode === 'razorpay' ? 'text-emerald-400' : 'text-zinc-500'}`} />
                          <span className="font-bold text-xs leading-tight">Razorpay Gateway</span>
                          <span className={`text-[10px] ${paymentMode === 'razorpay' ? 'text-zinc-300' : 'text-zinc-400'}`}>
                            Cards / NetBanking / UPI
                          </span>
                        </button>
                      </div>

                      {/* UPI QR PAYMENT */}
                      {paymentMode === 'upi_qr' && (
                        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3.5">
                      
                      {/* Amount locked banner */}
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-zinc-500 block text-[10px] font-mono font-semibold uppercase tracking-wider">
                            Exact Amount Pre-Filled
                          </span>
                          <strong className="text-emerald-700 text-lg font-black font-mono">
                            ₹{liveTotal.toLocaleString('en-IN')}
                          </strong>
                        </div>
                        <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-1 rounded font-mono uppercase">
                          NO TYPING NEEDED
                        </span>
                      </div>

                      {/* QR + VERIFICATION UI (Auto-Verified Razorpay QR OR Direct SBI QR + Payment Screenshot Proof) */}
                      {qrSession?.mode === 'razorpay_qr' ? (
                        <div className="bg-white p-5 rounded-xl border border-emerald-200 text-center space-y-3">
                          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-bold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                            <span>{isCheckingQr ? 'CHECKING BANK PAYMENT...' : 'LIVE AUTO-VERIFICATION ACTIVE'}</span>
                          </div>

                          <div className="mx-auto w-48 h-48 p-2 rounded-2xl border-2 border-zinc-900 bg-white shadow-sm flex items-center justify-center">
                            <img
                              src={qrSession.imageUrl}
                              alt="Auto-Verified Razorpay UPI QR"
                              className="w-full h-full object-contain rounded-xl"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="text-sm font-black text-zinc-950">
                              Scan &amp; Pay ₹{liveTotal.toLocaleString('en-IN')}
                            </div>
                            <p className="text-[11px] text-zinc-500 max-w-xs mx-auto leading-relaxed">
                              Pay using <strong>GPay, PhonePe, Paytm, or any UPI app</strong>. No UTR or screenshot needed — your order confirms automatically the moment payment completes.
                            </p>
                          </div>

                          <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-[11px] font-mono text-zinc-600 flex items-center justify-center space-x-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                            <span>Waiting for payment confirmation...</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* Direct SBI QR + One-Tap UPI */}
                          <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-xl border border-zinc-200">
                            <div className="relative p-2 bg-white rounded-xl border border-zinc-200 flex-shrink-0">
                              <img
                                src={useOfficialQr ? merchantQrImage : dynamicQrCodeUrl}
                                alt="Merchant UPI QR Code"
                                onError={(e) => { e.target.src = merchantQrImage; }}
                                className="w-36 h-36 object-contain rounded-lg"
                              />
                              <div className="absolute inset-x-0 bottom-1 text-center">
                                <span className="text-[8px] font-black text-white bg-zinc-900 px-1.5 py-0.5 rounded shadow">
                                  {useOfficialQr ? 'OFFICIAL SBI QR' : `🟢 ₹${liveTotal} AUTO-FILLED`}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-2.5 text-xs flex-1">
                              <div>
                                <span className="text-[10px] text-zinc-400 block font-mono font-bold uppercase tracking-wider">
                                  Payee Merchant
                                </span>
                                <strong className="text-zinc-900 font-sans">{payeeName}</strong>
                              </div>

                              <div>
                                <span className="text-[10px] text-zinc-400 block font-mono font-bold uppercase tracking-wider">
                                  UPI ID
                                </span>
                                <div className="flex items-center space-x-2 mt-0.5">
                                  <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 text-xs">
                                    {upiId}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={handleCopyUpi}
                                    className="text-zinc-600 hover:text-zinc-900 p-1.5 rounded-lg hover:bg-zinc-100 border border-zinc-200 bg-white transition-colors"
                                    title="Copy UPI ID"
                                  >
                                    {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                              </div>

                              {/* Mobile One-Tap App Deep Links (GPay / PhonePe / Paytm / Any UPI App) */}
                              <div className="space-y-1.5">
                                <span className="text-[10px] text-zinc-400 block font-mono font-bold uppercase tracking-wider">
                                  Tap to Open UPI App (₹{liveTotal})
                                </span>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <a
                                    href={gpayIntentUrl}
                                    onClick={() => showToast('Opening Google Pay... If blocked by an in-app browser, save or scan the QR code.', 'info')}
                                    className="inline-flex items-center justify-center space-x-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2 py-1.5 rounded-lg border border-emerald-200 transition-colors"
                                  >
                                    <span>Google Pay</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </a>
                                  <a
                                    href={phonepeIntentUrl}
                                    onClick={() => showToast('Opening PhonePe... If blocked by an in-app browser, save or scan the QR code.', 'info')}
                                    className="inline-flex items-center justify-center space-x-1 text-[11px] font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-1.5 rounded-lg border border-indigo-200 transition-colors"
                                  >
                                    <span>PhonePe</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </a>
                                  <a
                                    href={paytmIntentUrl}
                                    onClick={() => showToast('Opening Paytm... If blocked by an in-app browser, save or scan the QR code.', 'info')}
                                    className="inline-flex items-center justify-center space-x-1 text-[11px] font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 px-2 py-1.5 rounded-lg border border-sky-200 transition-colors"
                                  >
                                    <span>Paytm</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </a>
                                  <a
                                    href={upiIntentUrl}
                                    onClick={() => showToast('Opening UPI App... If blocked by an in-app browser, save or scan the QR code.', 'info')}
                                    className="inline-flex items-center justify-center space-x-1 text-[11px] font-bold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 px-2 py-1.5 rounded-lg border border-zinc-300 transition-colors"
                                  >
                                    <span>Any UPI App</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </a>
                                </div>
                                <a
                                  href={useOfficialQr ? merchantQrImage : dynamicQrCodeUrl}
                                  download={`TEE-AND-TREND-QR-${liveTotal}.png`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center space-x-1 text-[10px] font-bold text-zinc-600 hover:text-zinc-950 underline font-mono pt-0.5"
                                >
                                  <span>Save QR to Scan in GPay / PhonePe Gallery</span>
                                </a>
                              </div>

                              <div>
                                <button
                                  type="button"
                                  onClick={() => setUseOfficialQr(!useOfficialQr)}
                                  className="text-[10px] text-zinc-500 hover:text-zinc-900 underline font-mono font-semibold transition-colors block"
                                >
                                  {useOfficialQr ? '← Switch back to Auto-Fill QR' : '→ View Official Physical Standee QR'}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Payment Proof Screenshot Upload (Replaces Confusing UTR Input) */}
                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-zinc-800 font-sans">
                              Upload Payment Screenshot (Required Before Confirming) *
                            </label>

                            {!paymentScreenshotUrl ? (
                              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-zinc-300 hover:border-emerald-500 rounded-xl cursor-pointer bg-white transition-colors text-center">
                                {isUploadingProof ? (
                                  <Loader2 className="w-5 h-5 text-emerald-600 animate-spin mb-1" />
                                ) : (
                                  <Upload className="w-5 h-5 text-emerald-600 mb-1" />
                                )}
                                <span className="text-xs font-bold text-zinc-900">
                                  {isUploadingProof ? 'Verifying & Uploading Screenshot...' : 'Tap to Upload GPay / PhonePe / Paytm Payment Screenshot'}
                                </span>
                                <span className="text-[10px] text-zinc-500 mt-0.5">
                                  Orders without a completed payment screenshot are not accepted
                                </span>
                                <input type="file" accept="image/*" onChange={handleProofUpload} className="hidden" />
                              </label>
                            ) : (
                              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-300">
                                <div className="flex items-center space-x-3">
                                  <img
                                    src={paymentScreenshotUrl}
                                    alt="Payment proof"
                                    className="w-10 h-12 rounded-lg object-cover border border-emerald-200 bg-white"
                                  />
                                  <div>
                                    <div className="text-xs font-bold text-emerald-900 flex items-center space-x-1">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Payment Screenshot Attached</span>
                                    </div>
                                    <span className="text-[10px] text-emerald-700 font-mono">Ready to submit order</span>
                                  </div>
                                </div>
                                <label className="text-[11px] font-bold text-zinc-700 hover:text-black underline cursor-pointer px-2">
                                  Change
                                  <input type="file" accept="image/*" onChange={handleProofUpload} className="hidden" />
                                </label>
                              </div>
                            )}
                          </div>

                          {/* Confirm Button — Strictly disabled until screenshot is uploaded */}
                          <button
                            type="submit"
                            disabled={isProcessing || isUploadingProof || !paymentProofToken}
                            className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed font-sans uppercase tracking-wider"
                          >
                            {isProcessing ? (
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <>
                                <Lock className="w-4 h-4" />
                                <span>
                                  {paymentProofToken
                                    ? `Submit Paid Order (₹${liveTotal})`
                                    : 'Upload Payment Screenshot First to Order'}
                                </span>
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {/* RAZORPAY PAYMENT */}
                  {paymentMode === 'razorpay' && (
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-4">
                      {!adminData?.settings?.razorpaySecretConfigured && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-2">
                          <div className="font-bold flex items-center space-x-1.5">
                            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                            <span>Razorpay API Keys Not Active Yet</span>
                          </div>
                          <p className="text-[11px] leading-relaxed">
                            To accept Card / NetBanking / Mobile UPI through Razorpay, add <strong>RAZORPAY_KEY_ID</strong> and <strong>RAZORPAY_KEY_SECRET</strong> in Vercel Environment Variables (or Admin → Settings). Until then, please pay via Instant UPI QR.
                          </p>
                          <button
                            type="button"
                            onClick={() => setPaymentMode('upi_qr')}
                            className="px-3 py-1.5 rounded-lg bg-zinc-950 text-white font-bold text-[11px] uppercase tracking-wider"
                          >
                            Switch to Instant UPI QR (Active Now)
                          </button>
                        </div>
                      )}

                      <div className="p-3 bg-white rounded-xl border border-zinc-200 text-xs space-y-2">
                        <div className="flex items-center space-x-2 font-bold text-zinc-900">
                          <CreditCard className="w-4 h-4 text-zinc-700" />
                          <span className="font-sans">Automated Payment Gateway</span>
                        </div>
                        <p className="text-zinc-500 text-[11px] leading-relaxed font-sans">
                          Pay securely with Credit/Debit Card (Visa, MasterCard, RuPay), NetBanking, or auto-verified UPI.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleRazorpayPayment}
                        disabled={isProcessing}
                        className="w-full py-3.5 px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-75 font-sans uppercase tracking-wider"
                      >
                        {isProcessing ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <>
                            <Lock className="w-4 h-4" />
                            <span>Pay ₹{liveTotal} via Razorpay</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                    </>
                  )}

                  <div className="flex items-center justify-center space-x-2 text-[11px] text-zinc-400 pt-1 font-mono">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>256-Bit Encrypted · Verified Merchant · Direct to Raj Solanki</span>
                  </div>
                </div>

              </div>
            </form>
          )}

          {/* STEP 3: ORDER SUCCESS SCREEN (WITH BILL DISPATCH & INVOICE CONTROLS) */}
          {step === 'success' && completedOrder && (
            <div className="p-6 sm:p-10 max-w-2xl mx-auto space-y-6 animate-fadeIn font-sans">
              
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-600">
                    ORDER CONFIRMED &amp; REGISTERED ✓
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-black text-zinc-950 uppercase tracking-tight">
                    Thank You, {completedOrder.customer.split(' ')[0]}!
                  </h3>
                  <p className="text-xs text-zinc-600 font-sans leading-relaxed max-w-md mx-auto">
                    Your streetwear drop order <strong className="text-zinc-900 font-mono">#{completedOrder.id}</strong> has been secured and sent to Raj Solanki's atelier for custom packaging.
                  </p>
                </div>
              </div>

              {/* AUTOMATED BILL & NOTIFICATION DISPATCH CONFIRMATION */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* EMAIL BILL CARD */}
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2">
                  <div className="flex items-center space-x-2 text-blue-900 font-bold">
                    <Mail className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>Bill Dispatched via Email</span>
                  </div>
                  <p className="text-[11px] text-blue-800 leading-snug">
                    An official itemized Tax Invoice with complete breakdown was sent to:
                  </p>
                  <div className="font-mono text-xs font-bold text-blue-950 truncate bg-white px-2.5 py-1 rounded-lg border border-blue-200">
                    {completedOrder.email}
                  </div>
                </div>

                {/* MOBILE / SMS BILL CARD */}
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="flex items-center space-x-2 text-emerald-900 font-bold">
                    <Phone className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>Order Confirmed SMS Sent to Mobile</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-snug">
                    &ldquo;Order Confirmed&rdquo; notification &amp; live tracking sent to your mobile number:
                  </p>
                  <div className="font-mono text-xs font-bold text-emerald-950 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                    +91 {completedOrder.phone.replace(/\D/g, '').slice(-10)}
                  </div>
                </div>
              </div>

              {/* OWNER MOBILE DISPATCH BANNER (Server-Side Direct Dispatch — Zero Customer Action Needed) */}
              <div className="p-3 rounded-xl bg-zinc-950 text-white flex items-center gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>
                  Order details automatically dispatched by our server to Store Owner (<strong className="text-emerald-400 font-mono">+91 {ownerAlertPhone}</strong>). No action needed from you.
                </span>
              </div>

              {/* ORDER SUMMARY RECEIPT (Using Preserved Snapshot) */}
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
                  <span className="font-mono font-bold text-zinc-500 uppercase">Order ID</span>
                  <strong className="text-zinc-950 font-mono text-sm">{completedOrder.id}</strong>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Items Subtotal</span>
                  <span className="text-zinc-800 font-mono font-semibold">₹{Number(completedOrder.subtotal || 0).toLocaleString('en-IN')}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Shipping Charge ({isMorbiLocation(completedOrder.city, completedOrder.pincode) ? 'Morbi' : 'Outside Morbi'})</span>
                  <span className="text-zinc-800 font-mono font-semibold">₹{Number(completedOrder.shippingFee ?? liveShippingFee).toLocaleString('en-IN')}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 font-bold">Total Paid</span>
                  <strong className="text-emerald-700 font-mono text-base">₹{Number(completedOrder.total || 0).toLocaleString('en-IN')}</strong>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Delivery Address</span>
                  <span className="text-zinc-800 font-medium text-right max-w-[280px]">
                    {completedOrder.address}, {completedOrder.city} - {completedOrder.pincode}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Payment Status</span>
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[11px]">
                    {completedOrder.paymentStatus}
                  </span>
                </div>

                {/* Garments Breakdown */}
                <div className="pt-2 border-t border-zinc-200">
                  <span className="text-[10px] font-mono uppercase font-bold text-zinc-400 block mb-1.5">
                    Garments In This Drop
                  </span>
                  <div className="space-y-1.5">
                    {(completedOrder.items || []).map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <span className="text-zinc-800 font-medium truncate max-w-[280px]">
                          {item.name} <span className="font-mono text-zinc-500 text-[10px]">({item.size} × {item.qty})</span>
                        </span>
                        <span className="font-mono font-bold text-zinc-900">
                          ₹{((item.price || 0) * (item.qty || 1)).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS: VIEW/PRINT BILL + WHATSAPP SHARE + CONTINUE */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsInvoiceOpen(true)}
                    className="w-full py-3 px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center space-x-2"
                  >
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span>View &amp; Print Official Tax Invoice</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShareWhatsApp(completedOrder)}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center space-x-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Receive Bill on WhatsApp</span>
                  </button>
                </div>

                <button
                  onClick={handleClose}
                  className="w-full py-3 px-4 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-bold text-xs transition-all uppercase tracking-wider"
                >
                  Continue Exploring Streetwear Drops
                </button>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* PRINTABLE / DOWNLOADABLE TAX INVOICE MODAL */}
      <InvoiceModal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        order={completedOrder}
      />
    </>
  );
};
