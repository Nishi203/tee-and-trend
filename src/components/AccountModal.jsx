import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  X, 
  User, 
  Package, 
  LogOut, 
  ShieldCheck, 
  Clock, 
  Truck, 
  ChevronRight, 
  ChevronDown,
  Search, 
  CheckCircle2, 
  Copy, 
  Check, 
  ExternalLink,
  MapPin,
  AlertCircle
} from 'lucide-react';

export const AccountModal = () => {
  const { 
    isAccountOpen, 
    setIsAccountOpen, 
    adminData, 
    customerUser, 
    logoutCustomer, 
    setIsGoogleLoginModalOpen,
    isAdminLoggedIn,
    setIsAdminLoginModalOpen,
    navigateTo,
    showToast 
  } = useStore();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'tracking' | 'profile'
  const [liveOrders, setLiveOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [copiedAwb, setCopiedAwb] = useState('');

  // Live Tracking Tab state
  const [trackQueryId, setTrackQueryId] = useState('');
  const [trackContact, setTrackContact] = useState('');
  const [isSearchingTrack, setIsSearchingTrack] = useState(false);
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');

  // Sync real order history directly from database API
  useEffect(() => {
    if (customerUser?.email && isAccountOpen) {
      setIsLoadingOrders(true);
      fetch(`/api/customer/orders?email=${encodeURIComponent(customerUser.email)}`)
        .then(res => res.json())
        .then(json => {
          if (json.success && Array.isArray(json.data)) {
            setLiveOrders(json.data);
          }
        })
        .catch(() => {})
        .finally(() => setIsLoadingOrders(false));
    }
  }, [customerUser?.email, isAccountOpen]);

  if (!isAccountOpen) return null;

  const customerOrders = liveOrders.length > 0
    ? liveOrders
    : (customerUser
        ? (adminData.orders || []).filter(o =>
            o.email && customerUser.email &&
            o.email.toLowerCase() === customerUser.email.toLowerCase()
          )
        : []);

  const handleCopyAwb = (awb) => {
    navigator.clipboard?.writeText(awb);
    setCopiedAwb(awb);
    showToast(`AWB ${awb} copied!`, 'success');
    setTimeout(() => setCopiedAwb(''), 2000);
  };

  const handleTrackSearch = async (e) => {
    e.preventDefault();
    if (!trackQueryId.trim()) return;

    setIsSearchingTrack(true);
    setTrackError('');
    setTrackResult(null);

    try {
      const url = `/api/orders/track?id=${encodeURIComponent(trackQueryId.trim())}${trackContact.trim() ? `&contact=${encodeURIComponent(trackContact.trim())}` : ''}`;
      const res = await fetch(url);
      const json = await res.json();

      if (json.success && json.data) {
        setTrackResult(json.data);
      } else {
        setTrackError(json.message || 'Order not found in registry. Please verify the Order ID.');
      }
    } catch {
      setTrackError('Could not connect to tracking server. Please try again.');
    } finally {
      setIsSearchingTrack(false);
    }
  };

  const orderStages = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 bg-white text-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between bg-zinc-950 text-white">
          <div className="flex items-center space-x-3">
            {customerUser?.avatar ? (
              <img
                src={customerUser.avatar}
                alt={customerUser.name}
                className="w-11 h-11 rounded-full object-cover border-2 border-emerald-400 shadow-sm"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-zinc-800 border-2 border-zinc-700 text-white font-bold flex items-center justify-center">
                <User className="w-5 h-5 text-zinc-300" />
              </div>
            )}
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-base text-white">
                  {customerUser ? customerUser.name : 'Guest Customer'}
                </h3>
                {customerUser && (
                  <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-500 text-black rounded font-mono uppercase">
                    Google Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 font-mono">
                {customerUser ? customerUser.email : 'Track your order or sign in'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAccountOpen(false)}
            className="p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TAB BAR */}
        <div className="flex border-b border-zinc-200 bg-zinc-50 overflow-x-auto">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 px-5 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'orders'
                ? 'border-zinc-950 text-zinc-950 bg-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            My Orders ({customerOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('tracking')}
            className={`py-3 px-5 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition-colors whitespace-nowrap flex items-center space-x-1.5 ${
              activeTab === 'tracking'
                ? 'border-zinc-950 text-zinc-950 bg-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Live Tracking</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-5 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'profile'
                ? 'border-zinc-950 text-zinc-950 bg-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Profile &amp; Account
          </button>
        </div>

        {/* TAB CONTENT */}
        <div className="p-6 max-h-[500px] overflow-y-auto">
          
          {/* ==================== TAB 1: MY ORDERS ==================== */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {!customerUser ? (
                <div className="text-center py-10 space-y-3">
                  <User className="w-10 h-10 text-zinc-300 mx-auto" />
                  <p className="text-sm text-zinc-700 font-semibold">Sign in with Google to view your order history</p>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                    Orders placed with your Google account are permanently stored in the atelier database.
                  </p>
                  <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2">
                    <button
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsGoogleLoginModalOpen(true);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-all"
                    >
                      Sign In with Google
                    </button>
                    <button
                      onClick={() => setActiveTab('tracking')}
                      className="px-5 py-2.5 rounded-xl border border-zinc-300 hover:border-zinc-950 text-zinc-900 font-bold text-xs uppercase tracking-wider transition-all"
                    >
                      Track Order as Guest
                    </button>
                  </div>
                </div>
              ) : customerOrders.length === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <Package className="w-10 h-10 text-zinc-300 mx-auto" />
                  <p className="text-sm text-zinc-700 font-semibold">No orders placed yet</p>
                  <p className="text-xs text-zinc-500">Your streetwear orders will appear here automatically.</p>
                </div>
              ) : (
                customerOrders.map((ord) => {
                  const isExpanded = expandedOrderId === ord.id;
                  const currentStageIdx = orderStages.indexOf(ord.orderStatus);
                  const isCancelled = ord.orderStatus === 'Cancelled';
                  const isRefunded = ord.orderStatus === 'Refunded';

                  return (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-zinc-200 bg-zinc-50/70 overflow-hidden transition-all hover:border-zinc-300"
                    >
                      {/* CARD HEADER */}
                      <div 
                        onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
                        className="p-4 cursor-pointer flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-[10px] font-mono text-zinc-400 uppercase">Order ID</div>
                          <strong className="text-zinc-950 font-mono font-bold text-sm block">{ord.id}</strong>
                          <span className="text-[11px] text-zinc-500 font-mono">{ord.date}</span>
                        </div>

                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider inline-block ${
                              ord.orderStatus === 'Delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.orderStatus === 'Shipped'
                                ? 'bg-blue-100 text-blue-800'
                                : isCancelled || isRefunded
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              ● {ord.orderStatus || 'Processing'}
                            </span>
                            <div className="font-mono font-black text-xs text-zinc-950 mt-1">
                              ₹{Number(ord.total).toLocaleString('en-IN')}
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-zinc-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-zinc-400" />
                          )}
                        </div>
                      </div>

                      {/* EXPANDABLE BODY */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-2 border-t border-zinc-200/80 bg-white space-y-4 text-xs font-mono">
                          
                          {/* 5-STEP LIFECYCLE PROGRESS */}
                          {!isCancelled && !isRefunded && (
                            <div className="py-2">
                              <div className="text-[10px] uppercase font-bold text-zinc-400 mb-2">Order Journey</div>
                              <div className="grid grid-cols-5 gap-1 text-center">
                                {orderStages.map((stg, sIdx) => {
                                  const isDone = sIdx <= currentStageIdx;
                                  const isCurrent = sIdx === currentStageIdx;
                                  return (
                                    <div key={stg} className="space-y-1">
                                      <div className={`h-1.5 rounded-full transition-all ${
                                        isDone ? 'bg-emerald-500' : 'bg-zinc-200'
                                      }`} />
                                      <span className={`text-[9px] block uppercase ${
                                        isCurrent 
                                          ? 'font-black text-emerald-600' 
                                          : isDone 
                                          ? 'font-bold text-zinc-700' 
                                          : 'text-zinc-400'
                                      }`}>
                                        {stg}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* ITEMS LIST */}
                          <div className="space-y-1.5 py-2 border-y border-zinc-100">
                            {(ord.items || []).map((it, idx) => (
                              <div key={idx} className="flex justify-between items-center text-zinc-800">
                                <span>{it.qty || 1}× {it.name} <strong className="text-zinc-950">({it.size})</strong></span>
                                <span className="font-bold">₹{((it.price || 0) * (it.qty || 1)).toLocaleString('en-IN')}</span>
                              </div>
                            ))}
                          </div>

                          {/* SHIPPING & TRACKING DETAILS */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-zinc-600">
                            <div>
                              <span className="text-zinc-400 block text-[10px] uppercase">Delivery Address:</span>
                              <strong className="text-zinc-900">
                                {[ord.address, ord.city, ord.pincode].filter(Boolean).join(', ')}
                              </strong>
                            </div>
                            <div>
                              <span className="text-zinc-400 block text-[10px] uppercase">Payment:</span>
                              <strong className="text-emerald-600">{ord.paymentMethod}</strong> ({ord.paymentStatus})
                            </div>
                          </div>

                          {/* AIRWAY BILL & COURIER LINK */}
                          {ord.trackingNumber && (
                            <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Truck className="w-4 h-4 text-emerald-500" />
                                <div>
                                  <div className="text-[10px] text-zinc-400 uppercase font-bold">Courier Tracking AWB</div>
                                  <div className="font-bold text-zinc-950">{ord.trackingNumber}</div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1">
                                <button
                                  onClick={() => handleCopyAwb(ord.trackingNumber)}
                                  className="p-1.5 rounded-lg border border-zinc-300 hover:border-zinc-950 text-zinc-600 hover:text-black transition-colors"
                                  title="Copy Tracking Number"
                                >
                                  {copiedAwb === ord.trackingNumber ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                                <a
                                  href={`https://www.delhivery.com/track/package/${ord.trackingNumber}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-black text-white font-bold text-[10px] uppercase tracking-wider flex items-center space-x-1"
                                >
                                  <span>Track</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                          )}

                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ==================== TAB 2: LIVE PUBLIC TRACKING ==================== */}
          {activeTab === 'tracking' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                <span className="text-xs font-bold text-zinc-900 uppercase font-mono tracking-wider block mb-1">
                  Public Real-Time Order Tracking
                </span>
                <p className="text-xs text-zinc-500 mb-4">
                  Enter your Order ID (from invoice/SMS/email) to view real-time atelier packaging and courier delivery status.
                </p>

                <form onSubmit={handleTrackSearch} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="e.g. TT-ORD-1048"
                      value={trackQueryId}
                      onChange={(e) => setTrackQueryId(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs font-mono text-zinc-900 focus:outline-none focus:border-zinc-900 uppercase"
                    />
                    <input
                      type="text"
                      placeholder="Email or Mobile (optional)"
                      value={trackContact}
                      onChange={(e) => setTrackContact(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs font-mono text-zinc-900 focus:outline-none focus:border-zinc-900"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSearchingTrack}
                    className="w-full py-2.5 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs uppercase tracking-wider font-mono transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>{isSearchingTrack ? 'Querying Registry...' : 'Track My Shipment'}</span>
                  </button>
                </form>
              </div>

              {trackError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-mono flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{trackError}</span>
                </div>
              )}

              {/* TRACKING RESULT DISPLAY */}
              {trackResult && (
                <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-4 font-mono text-xs animate-fadeIn">
                  <div className="flex justify-between items-start pb-3 border-b border-zinc-200">
                    <div>
                      <div className="text-[10px] text-zinc-400 uppercase font-bold">Tracking Order</div>
                      <h4 className="text-base font-extrabold text-zinc-950">{trackResult.id}</h4>
                      <p className="text-[11px] text-zinc-500">Customer: <strong>{trackResult.customer}</strong></p>
                      {(trackResult.address || trackResult.city) && (
                        <p className="text-[11px] text-zinc-600 mt-0.5">
                          Address: <strong>{[trackResult.address, trackResult.city, trackResult.pincode].filter(Boolean).join(', ')}</strong>
                        </p>
                      )}
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                      ● {trackResult.orderStatus}
                    </span>
                  </div>

                  {/* TIMELINE */}
                  {Array.isArray(trackResult.timeline) && (
                    <div className="space-y-3 py-2">
                      <div className="text-[10px] font-bold text-zinc-400 uppercase">Live Delivery Milestones</div>
                      <div className="space-y-2.5">
                        {trackResult.timeline.map((step, idx) => (
                          <div key={idx} className="flex items-start space-x-3">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                              step.completed ? 'bg-emerald-500 text-white' : 'bg-zinc-200 text-zinc-400'
                            }`}>
                              <Check className="w-3 h-3" />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between">
                                <strong className={`text-xs ${step.completed ? 'text-zinc-950 font-bold' : 'text-zinc-400'}`}>
                                  {step.title}
                                </strong>
                                <span className="text-[10px] text-zinc-400">{step.date}</span>
                              </div>
                              <p className="text-[11px] text-zinc-500">{step.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* COURIER & AWB */}
                  <div className="pt-3 border-t border-zinc-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase block">Courier Partner:</span>
                      <strong className="text-zinc-950">{trackResult.courier}</strong>
                      <div className="text-[11px] text-zinc-500">AWB: <strong className="text-blue-600">{trackResult.trackingNumber}</strong></div>
                    </div>
                    <a
                      href={trackResult.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-zinc-950 text-white font-bold text-[11px] uppercase tracking-wider flex items-center space-x-1.5"
                    >
                      <span>Carrier Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 3: PROFILE ==================== */}
          {activeTab === 'profile' && (
            <div className="space-y-5">
              {customerUser ? (
                <>
                  <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
                    <div className="flex items-center space-x-3">
                      <img src={customerUser.avatar} alt={customerUser.name} className="w-14 h-14 rounded-full object-cover border-2 border-zinc-200" />
                      <div>
                        <div className="font-bold text-base text-zinc-950">{customerUser.name}</div>
                        <div className="text-xs text-zinc-500 font-mono">{customerUser.email}</div>
                        <div className="mt-1 text-[10px] font-bold text-emerald-600 uppercase font-mono tracking-wider">
                          ✓ Google Authenticated Buyer
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2 text-xs text-zinc-700 font-mono">
                    <div className="font-bold text-zinc-950 uppercase text-[11px] tracking-widest mb-2">Account Metrics</div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Total Orders Placed:</span>
                      <span className="font-bold font-mono">{customerOrders.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Total Spent:</span>
                      <span className="font-bold font-mono text-emerald-600">
                        ₹{customerOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      logoutCustomer();
                      setIsAccountOpen(false);
                    }}
                    className="w-full py-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs uppercase tracking-wider font-mono flex items-center justify-center space-x-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out from Google Account</span>
                  </button>
                </>
              ) : (
                <div className="text-center py-8 space-y-4">
                  <User className="w-10 h-10 text-zinc-300 mx-auto" />
                  <p className="text-sm text-zinc-700 font-bold">Not Signed In</p>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                    Sign in with your Google account to automatically link and track your streetwear purchases.
                  </p>
                  <button
                    onClick={() => {
                      setIsAccountOpen(false);
                      setIsGoogleLoginModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-zinc-950 text-white font-bold text-xs uppercase tracking-wider"
                  >
                    Continue with Google
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Discreet Store Owner Portal Switcher */}
          <div className="pt-4 mt-6 border-t border-zinc-200/80 flex items-center justify-between text-[11px] text-zinc-400 font-mono">
            <span>Store Administrator?</span>
            <button
              onClick={() => {
                setIsAccountOpen(false);
                const isAuthed = isAdminLoggedIn || (typeof window !== 'undefined' && localStorage.getItem('tt_admin_authenticated') === 'true');
                if (isAuthed) {
                  navigateTo('admin', null, true);
                } else {
                  setIsAdminLoginModalOpen(true);
                }
              }}
              className="font-bold text-zinc-700 hover:text-black uppercase tracking-wider transition-colors"
            >
              {isAdminLoggedIn ? 'Enter Admin Console →' : 'Owner Portal Sign-In →'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
