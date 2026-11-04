import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, User, Package, MapPin, Award, LogOut, CheckCircle, Clock, Truck, ShieldCheck } from 'lucide-react';

export const AccountModal = () => {
  const { 
    isAccountOpen, 
    setIsAccountOpen, 
    adminData, 
    customerUser,
    logoutCustomer,
    setIsGoogleLoginModalOpen,
    t 
  } = useStore();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'profile' | 'addresses'

  if (!isAccountOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-white text-gray-900 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-700 to-indigo-700 text-white">
          <div className="flex items-center space-x-3">
            {customerUser?.avatar ? (
              <img
                src={customerUser.avatar}
                alt={customerUser.name}
                className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-white/20 text-white font-extrabold flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
            )}
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-base text-white">
                  {customerUser ? customerUser.name : 'Guest Customer'}
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-green-500 text-white rounded">
                  {customerUser ? '✓ GOOGLE VERIFIED' : 'GUEST'}
                </span>
              </div>
              <p className="text-xs text-blue-100 font-mono">
                {customerUser ? customerUser.email : 'Login with Google to link orders'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAccountOpen(false)}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TABS */}
        <div className="flex border-b border-gray-200 bg-gray-50 px-5">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'orders'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders ({adminData.orders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'profile'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile &amp; Google Auth</span>
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'addresses'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Saved Address</span>
          </button>
        </div>

        {/* TAB CONTENTS */}
        <div className="p-6 max-h-[480px] overflow-y-auto">
          
          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {adminData.orders.length === 0 ? (
                <div className="text-center py-12 text-xs text-gray-500">
                  No orders placed yet.
                </div>
              ) : (
                adminData.orders.map((ord) => (
                  <div 
                    key={ord.id}
                    className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-gray-200">
                      <div>
                        <span className="text-gray-400 block text-[10px]">ORDER ID</span>
                        <strong className="text-gray-900 font-mono font-bold">{ord.id}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] text-right">DATE</span>
                        <span className="text-gray-600 font-medium">{ord.date}</span>
                      </div>
                      <div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ord.orderStatus === 'Delivered' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {ord.orderStatus}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      {ord.items.map((it, i) => (
                        <div key={i} className="flex justify-between text-gray-700">
                          <span>{it.qty}x {it.name} ({it.size})</span>
                          <span className="font-bold text-gray-900">₹{it.price * it.qty}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-xs">
                      <span className="text-gray-500 text-[11px]">Payment: <strong className="text-gray-800">{ord.paymentMethod}</strong></span>
                      <span className="font-black text-gray-900 text-sm">Total: ₹{ord.total}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: PROFILE & GOOGLE AUTH */}
          {activeTab === 'profile' && (
            <div className="space-y-4 text-xs">
              {customerUser ? (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-3">
                  <div className="flex items-center space-x-3">
                    <img
                      src={customerUser.avatar}
                      alt={customerUser.name}
                      className="w-12 h-12 rounded-full border border-blue-500"
                    />
                    <div>
                      <div className="text-sm font-bold text-gray-900">{customerUser.name}</div>
                      <div className="text-xs text-gray-500 font-mono">{customerUser.email}</div>
                      <div className="text-[11px] text-green-700 font-semibold mt-0.5">
                        ✓ Connected via Google Identity Services
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      logoutCustomer();
                      setIsAccountOpen(false);
                    }}
                    className="py-2 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors"
                  >
                    Sign Out of Google
                  </button>
                </div>
              ) : (
                <div className="p-6 rounded-xl border border-gray-200 bg-gray-50 text-center space-y-3">
                  <ShieldCheck className="w-8 h-8 text-blue-600 mx-auto" />
                  <div>
                    <h4 className="font-bold text-sm text-gray-900">Not Signed In</h4>
                    <p className="text-xs text-gray-500 mt-1">
                      Sign in with your Google account to access saved delivery addresses and track past orders.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsAccountOpen(false);
                      setIsGoogleLoginModalOpen(true);
                    }}
                    className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    Sign In with Google
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 text-xs space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Primary Delivery Destination
              </span>
              <div className="font-bold text-gray-900">{customerUser ? customerUser.name : 'Raj Solanki'}</div>
              <div className="text-gray-600">402 Urban Heights, S.G. Highway</div>
              <div className="text-gray-600">Ahmedabad, Gujarat - 380054</div>
              <div className="text-gray-600">Phone: +91 98765 43210</div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
