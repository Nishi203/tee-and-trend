import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, ShieldCheck, ArrowRight, UserPlus, CheckCircle2 } from 'lucide-react';

export const GoogleLoginModal = () => {
  const { 
    isGoogleLoginModalOpen, 
    setIsGoogleLoginModalOpen, 
    loginWithGoogle 
  } = useStore();

  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);

  if (!isGoogleLoginModalOpen) return null;

  const demoAccounts = [
    {
      name: 'Raj Solanki',
      email: 'rajsolanki23726@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
      badge: 'Store Founder / Google Verified'
    },
    {
      name: 'Aarav Patel',
      email: 'aarav.patel.streetwear@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
      badge: 'Verified Buyer'
    },
    {
      name: 'Priya Sharma',
      email: 'priya.sharma99@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
      badge: 'Verified Buyer'
    }
  ];

  const handleSelectAccount = (account) => {
    loginWithGoogle(account);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customEmail || !customName) return;
    loginWithGoogle({
      name: customName,
      email: customEmail,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(customName)}&background=2874F0&color=fff`
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden text-gray-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header with Google Brand Mark */}
        <div className="p-6 border-b border-gray-100 relative">
          <button
            onClick={() => setIsGoogleLoginModalOpen(false)}
            className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-3 mb-2">
            {/* Google Multicolor 'G' */}
            <svg className="w-8 h-8" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>

            <div>
              <h3 className="font-bold text-lg text-gray-900 leading-tight">
                Sign in with Google
              </h3>
              <p className="text-xs text-gray-500">
                to place your order on <span className="font-semibold text-blue-600">TEE AND TREND</span>
              </p>
            </div>
          </div>
        </div>

        {/* Notice for ordering */}
        <div className="bg-amber-50 px-6 py-2.5 border-b border-amber-100 flex items-center space-x-2 text-xs text-amber-800">
          <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>Customer login required to link purchase invoice &amp; order tracking.</span>
        </div>

        {/* Body Content */}
        <div className="p-6">
          {!isCustomMode ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                Choose a Google Account
              </p>

              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => handleSelectAccount(acc)}
                  className="w-full p-3 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50/50 flex items-center justify-between transition-all group text-left"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={acc.avatar}
                      alt={acc.name}
                      className="w-10 h-10 rounded-full object-cover border border-gray-200 group-hover:border-blue-500"
                    />
                    <div>
                      <div className="text-sm font-bold text-gray-900 group-hover:text-blue-600 flex items-center space-x-1.5">
                        <span>{acc.name}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 inline" />
                      </div>
                      <div className="text-xs text-gray-500 font-mono">
                        {acc.email}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </button>
              ))}

              <div className="pt-2">
                <button
                  onClick={() => setIsCustomMode(true)}
                  className="w-full py-2.5 px-4 rounded-xl border border-dashed border-gray-300 hover:border-gray-400 text-gray-600 text-xs font-semibold flex items-center justify-center space-x-2 hover:bg-gray-50 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Use another Google account</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Raj Solanki"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Google Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCustomMode(false)}
                  className="w-1/3 py-2.5 px-3 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md"
                >
                  Continue with Google
                </button>
              </div>
            </form>
          )}

          {/* Footer disclaimer */}
          <div className="mt-6 pt-4 border-t border-gray-100 text-[11px] text-gray-400 text-center">
            To continue, Google will share your name, email address, and profile picture with TEE AND TREND. See our Privacy Policy.
          </div>
        </div>
      </div>
    </div>
  );
};
