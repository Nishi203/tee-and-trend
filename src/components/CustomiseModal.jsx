import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import {
  X,
  MessageCircle,
  Sparkles,
  Palette,
  Scissors,
  Layers,
  CheckCircle2,
  Phone,
  ArrowUpRight,
  Copy,
  Check
} from 'lucide-react';

export const CustomiseModal = () => {
  const {
    isCustomiseOpen,
    setIsCustomiseOpen,
    customiseProduct,
    adminData,
    showToast
  } = useStore();

  const [selectedRequest, setSelectedRequest] = useState('Custom Back / Chest Print');
  const [customNote, setCustomNote] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);

  useEffect(() => {
    if (isCustomiseOpen) {
      setCustomNote('');
    }
  }, [isCustomiseOpen, customiseProduct]);

  if (!isCustomiseOpen) return null;

  const ownerWhatsAppRaw = (adminData?.settings?.ownerNotificationPhone || adminData?.settings?.phone || '9601570814')
    .replace(/\D/g, '')
    .slice(-10) || '9601570814';
  const formattedPhoneDisplay = `+91 ${ownerWhatsAppRaw.slice(0, 5)} ${ownerWhatsAppRaw.slice(5)}`;

  const presetOptions = [
    { label: 'Custom Back / Chest Print', icon: Palette },
    { label: 'Add Name / Jersey Number', icon: Sparkles },
    { label: 'Custom Fit / Sleeve Length', icon: Scissors },
    { label: 'Bulk / Team / College Order', icon: Layers }
  ];

  const prefilledWhatsAppMessage = `Hi TEE AND TREND Atelier! I want to customise my garment.%0A` +
    (customiseProduct ? `*Product:* ${encodeURIComponent(customiseProduct.name)}%0A` : '') +
    `*Customisation Type:* ${encodeURIComponent(selectedRequest)}%0A` +
    (customNote.trim() ? `*My Requirements:* ${encodeURIComponent(customNote.trim())}%0A` : '') +
    `Please share mockup & customisation details.`;

  const whatsappUrl = `https://wa.me/91${ownerWhatsAppRaw}?text=${prefilledWhatsAppMessage}`;

  const handleCopyNumber = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard?.writeText(ownerWhatsAppRaw);
    setCopiedPhone(true);
    showToast(`WhatsApp number ${formattedPhoneDisplay} copied!`, 'success');
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={() => setIsCustomiseOpen(false)}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 bg-white text-zinc-900 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP HEADER */}
        <div className="p-5 sm:p-6 bg-zinc-950 text-white flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-black text-base sm:text-lg uppercase tracking-tight leading-none">
                Customise Your Drop
              </h2>
              <p className="text-[11px] font-mono text-zinc-400 mt-1">
                Direct Atelier Customisation via WhatsApp
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsCustomiseOpen(false)}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-5 sm:p-6 space-y-5 font-sans">

          {/* Selected Product Banner (if opened from a Product Card / Detail) */}
          {customiseProduct && (
            <div className="flex items-center space-x-3.5 p-3 rounded-2xl bg-zinc-50 border border-zinc-200">
              <img
                src={customiseProduct.images?.[0] || '/images/tee-f1-beige.jpeg'}
                alt={customiseProduct.name}
                className="w-12 h-14 rounded-xl object-cover border border-zinc-200 bg-white flex-shrink-0"
                onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
              />
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-mono uppercase font-bold text-emerald-600 block">
                  Customising Garment
                </span>
                <div className="font-bold text-xs sm:text-sm text-zinc-950 truncate">
                  {customiseProduct.name}
                </div>
                <div className="text-[11px] font-mono text-zinc-500 mt-0.5">
                  Base Price: <strong className="text-zinc-900">₹{Number(customiseProduct.price).toLocaleString('en-IN')}</strong> · {customiseProduct.gsm || '240 GSM'}
                </div>
              </div>
            </div>
          )}

          {/* Customisation Option Pills */}
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-700">
              What Would You Like to Customise?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {presetOptions.map((opt) => {
                const Icon = opt.icon;
                const active = selectedRequest === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSelectedRequest(opt.label)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center space-x-2 ${
                      active
                        ? 'bg-zinc-950 text-white border-zinc-950 shadow-sm'
                        : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-emerald-400' : 'text-zinc-500'}`} />
                    <span className="leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Customisation Message */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-zinc-700">
              Your Design / Print Note (Optional)
            </label>
            <textarea
              rows={2}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="e.g. Print 'SOLANKI 07' on back in emerald puff ink, oversized XL fit..."
              className="w-full bg-zinc-50 border border-zinc-200 px-3.5 py-2.5 rounded-xl text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-all"
            />
          </div>

          {/* CLICKABLE WHATSAPP NUMBER CARD (96015 70814) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/60 border-2 border-emerald-500/40 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[11px] font-mono font-extrabold uppercase tracking-wider text-emerald-800">
                  Instant WhatsApp Atelier Desk
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                TAP NUMBER TO CHAT
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-emerald-200 shadow-2xs">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 group flex-1"
                title="Click to message +91 96015 70814 on WhatsApp"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-600 group-hover:bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm transition-colors">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-zinc-400 block">
                    WhatsApp Number (Click to Message)
                  </span>
                  <span className="text-lg sm:text-xl font-black font-mono text-zinc-950 group-hover:text-emerald-700 tracking-tight transition-colors flex items-center space-x-1">
                    <span>{formattedPhoneDisplay}</span>
                    <ArrowUpRight className="w-4 h-4 text-emerald-600" />
                  </span>
                </div>
              </a>

              <button
                type="button"
                onClick={handleCopyNumber}
                className="px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 text-xs font-mono font-bold flex items-center justify-center space-x-1.5 transition-colors"
                title="Copy WhatsApp Number"
              >
                {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md flex items-center justify-center space-x-2 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Message on WhatsApp ({ownerWhatsAppRaw})</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="flex items-center justify-center space-x-4 text-[11px] font-mono text-zinc-400 pt-1">
            <span className="flex items-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Custom Mockups</span>
            </span>
            <span>•</span>
            <span>240–380 GSM Fabric</span>
            <span>•</span>
            <span>Direct Owner Support</span>
          </div>

        </div>
      </div>
    </div>
  );
};
