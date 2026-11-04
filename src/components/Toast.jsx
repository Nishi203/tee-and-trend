import React from 'react';
import { useStore } from '../context/StoreContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast = () => {
  const { toast } = useStore();

  if (!toast.show) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
      <div className="flex items-center space-x-3 px-4 py-3 rounded-lg shadow-2xl bg-[#151515] border border-[#C6FF00]/40 text-white text-xs font-mono backdrop-blur-md">
        {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#C6FF00]" />}
        {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400" />}
        {toast.type === 'info' && <Info className="w-4 h-4 text-[#C6FF00]" />}
        <span className="font-semibold tracking-wide">{toast.message}</span>
      </div>
    </div>
  );
};
