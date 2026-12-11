import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Lock, Mail, Key, ShieldCheck, X, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const AdminLoginModal = () => {
  const { 
    isAdminLoginModalOpen, 
    setIsAdminLoginModalOpen,
    adminLogin,
    setCurrentView,
    showToast
  } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAdminLoginModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const result = await adminLogin(email, password);
      setIsSubmitting(false);
      
      if (result.success) {
        setEmail('');
        setPassword('');
        setErrorMsg('');
      } else {
        setErrorMsg(result.message || 'Invalid administrator credentials.');
      }
    } catch (err) {
      setIsSubmitting(false);
      setErrorMsg('Server connection failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div 
        className="w-full max-w-md bg-[#12141A] rounded-2xl shadow-2xl border border-zinc-800 overflow-hidden transform transition-all duration-300 text-white font-mono"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#181C26] border-b border-zinc-800 p-6 relative">
          <button
            onClick={() => { setIsAdminLoginModalOpen(false); setErrorMsg(''); }}
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center space-x-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-400 block">AUTHENTICATED ACCESS</span>
              <h2 className="text-base font-extrabold tracking-tight text-white">TEE & TREND Console</h2>
            </div>
          </div>
          <p className="text-[11px] text-zinc-400 mt-2">Restricted management dashboard. Server-verified authorization.</p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/50 flex items-center space-x-2.5 text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1.5">Administrator Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rajsolanki3813@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-[#0B0D12] border border-zinc-700 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-white placeholder-zinc-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1.5">Password</label>
              <div className="relative">
                <Key className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-xs bg-[#0B0D12] border border-zinc-700 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-white placeholder-zinc-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-2.5 px-4 rounded-xl font-extrabold text-xs bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg flex items-center justify-center space-x-2 transition-all duration-200 disabled:opacity-60 uppercase tracking-wider"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Verify Identity & Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-center space-x-1.5 text-[10px] text-zinc-500">
            <Lock className="w-3 h-3" />
            <span>Server-side verified · Session-based · TEE AND TREND</span>
          </div>
        </div>
      </div>
    </div>
  );
};
