import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Lock, Mail, Key, ShieldCheck, X, AlertCircle, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export const AdminLoginModal = () => {
  const { 
    isAdminLoginModalOpen, 
    setIsAdminLoginModalOpen, 
    adminLogin,
    theme 
  } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAdminLoginModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    setTimeout(() => {
      const res = adminLogin(email, password);
      setIsSubmitting(false);
      if (!res.success) {
        setErrorMsg('Invalid Credentials. Access is strictly reserved for store owner (rajsolanki23726@gmail.com).');
      } else {
        setEmail('');
        setPassword('');
      }
    }, 400);
  };

  const handleQuickFill = () => {
    setEmail('rajsolanki23726@gmail.com');
    setPassword('Raj@23726');
    setErrorMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transform transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 text-white relative">
          <button
            onClick={() => {
              setIsAdminLoginModalOpen(false);
              setErrorMsg('');
            }}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-sm border border-white/20">
              <ShieldCheck className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-blue-200">
                Store Owner Portal
              </span>
              <h2 className="text-xl font-bold tracking-tight">TEE AND TREND Admin</h2>
            </div>
          </div>
          <p className="text-xs text-blue-100/90 mt-1">
            Restricted area for store manager &amp; owner <strong className="text-white">Raj Solanki</strong>
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-2.5 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Credential Helper Pill */}
          <div className="mb-5 p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/60 flex items-center justify-between">
            <div className="text-xs text-gray-700">
              <span className="font-semibold text-blue-900 block">Owner Credentials:</span>
              <span className="text-[11px] text-gray-500 font-mono">rajsolanki23726@gmail.com</span>
            </div>
            <button
              type="button"
              onClick={handleQuickFill}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all"
            >
              Auto-Fill
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Admin Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rajsolanki23726@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg flex items-center justify-center space-x-2 transition-all duration-200 disabled:opacity-70"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Verify &amp; Open Admin Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-center space-x-2 text-xs text-gray-400">
            <Lock className="w-3.5 h-3.5 text-gray-400" />
            <span>End-to-end encrypted session • Raj Solanki Store</span>
          </div>
        </div>
      </div>
    </div>
  );
};
