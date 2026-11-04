import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, User, Package, MapPin, Award, LogOut, CheckCircle, Clock, Truck } from 'lucide-react';

export const AccountModal = () => {
  const { 
    isAccountOpen, 
    setIsAccountOpen, 
    adminData, 
    theme, 
    t 
  } = useStore();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'profile' | 'addresses'

  if (!isAccountOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md">
      <div 
        className={`relative w-full max-w-2xl rounded-xl overflow-hidden shadow-2xl border transition-all ${
          theme === 'dark' 
            ? 'bg-[#151515] border-[#2A2A2A] text-white' 
            : 'bg-white border-zinc-200 text-black'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-[#111111]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-[#C6FF00] text-black font-extrabold flex items-center justify-center font-display">
              RS
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-display font-bold text-base text-white">Raj Solanki Member Portal</h3>
                <span className="px-2 py-0.5 text-[10px] font-mono bg-[#C6FF00]/20 text-[#C6FF00] border border-[#C6FF00]/40 rounded font-bold">
                  VIP GRAIL COLLECTOR
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono">raj.solanki@streetwear.in • +91 98765 43210</p>
            </div>
          </div>
          <button
            onClick={() => setIsAccountOpen(false)}
            className="p-2 rounded text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TABS */}
        <div className="flex border-b border-zinc-800 bg-[#141414] px-5">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 px-4 text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'orders'
                ? 'border-[#C6FF00] text-[#C6FF00]'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders ({adminData.orders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-4 text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'profile'
                ? 'border-[#C6FF00] text-[#C6FF00]'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>VIP Street Perks</span>
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`py-3 px-4 text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'addresses'
                ? 'border-[#C6FF00] text-[#C6FF00]'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Addresses</span>
          </button>
        </div>

        {/* TAB CONTENT */}
        <div className="p-6 max-h-[460px] overflow-y-auto">
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {adminData.orders.slice(0, 4).map((ord) => (
                <div 
                  key={ord.id}
                  className="p-4 rounded-lg bg-[#1D1D1D] border border-zinc-800 text-xs font-mono space-y-3"
                >
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <div>
                      <span className="text-zinc-400">Order ID: </span>
                      <strong className="text-[#C6FF00]">{ord.id}</strong>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      ord.orderStatus === 'Delivered' 
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' 
                        : ord.orderStatus === 'Shipped'
                          ? 'bg-blue-950 text-blue-400 border border-blue-500/30'
                          : 'bg-yellow-950 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      ● {ord.orderStatus}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {ord.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-zinc-300">
                        <span>{item.qty}x {item.name} ({item.size})</span>
                        <span className="font-bold text-white">₹{item.price * item.qty}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-zinc-800 text-[11px] text-zinc-400">
                    <span>Date: {ord.date}</span>
                    <span>Total: <strong className="text-white text-xs">₹{ord.total.toLocaleString('en-IN')}</strong> ({ord.paymentMethod})</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-4 text-xs font-mono">
              <div className="p-4 rounded-lg bg-[#1D1D1D] border border-[#C6FF00]/30">
                <h4 className="font-display font-extrabold text-sm text-[#C6FF00] mb-2 uppercase">
                  VIP Streetwear Member Privileges
                </h4>
                <ul className="space-y-2 text-zinc-300">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-[#C6FF00]" />
                    <span>24-Hour Secret Early Access to all New Drops</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-[#C6FF00]" />
                    <span>Free Express Courier Shipping Across India</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-[#C6FF00]" />
                    <span>Invites to Raj Solanki Pop-Up Store Openings</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-[#C6FF00]" />
                    <span>Priority Support &amp; Instant 24/7 Exchange Concierge</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-3 text-xs font-mono">
              <div className="p-3.5 rounded-lg bg-[#1D1D1D] border border-zinc-800 flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-bold text-white">DEFAULT SHIPPING ADDRESS</span>
                    <span className="px-1.5 py-0.5 text-[9px] bg-[#C6FF00] text-black font-black rounded">PRIMARY</span>
                  </div>
                  <p className="text-zinc-400 leading-relaxed">
                    Raj Solanki<br />
                    Tee and Trend Design Atelier, 402 Urban Heights, S.G. Highway<br />
                    Ahmedabad, Gujarat - 380054<br />
                    Phone: +91 98765 43210
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-[#111111] border-t border-zinc-800 flex justify-end">
          <button
            onClick={() => setIsAccountOpen(false)}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-mono rounded text-white transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
