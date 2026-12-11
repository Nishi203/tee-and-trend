import React from 'react';
import { X, Printer, Download, Share2, CheckCircle2, ShieldCheck, Truck } from 'lucide-react';

export const InvoiceModal = ({ isOpen, onClose, order }) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const cleanPhone = (order.phone || '').replace(/\D/g, '').slice(-10);
    const itemsList = (order.items || [])
      .map((i, idx) => `${idx + 1}. ${i.name} (Size: ${i.size || 'L'}, Qty: ${i.qty || 1}) - ₹${((i.price || 0) * (i.qty || 1)).toLocaleString('en-IN')}`)
      .join('\n');

    const message = `*TEE & TREND — OFFICIAL ORDER INVOICE*
Order ID: #${order.id}
Customer: ${order.customer}
Date: ${order.date}
----------------------------------------
*GARMENTS ORDERED:*
${itemsList}
----------------------------------------
*Total Amount Paid: ₹${Number(order.total || 0).toLocaleString('en-IN')}*
Payment Mode: ${order.paymentMethod || 'Prepaid'}
Status: ${order.paymentStatus || 'Verified'}
Tracking AWB: ${order.trackingNumber || 'DELHIVERY-AIR'}
Dispatch: Within 24 Hours from Ahmedabad Atelier

Thank you for choosing TEE AND TREND!
_Wear Your Vibe._`;

    const url = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const items = order.items || [];
  const subtotal = items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.qty || 1)), 0);
  const delivery = order.total > subtotal ? (order.total - subtotal) : 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-zinc-200 bg-white text-zinc-900 transition-all font-sans my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP ACTION BAR (Hidden in Print) */}
        <div className="print:hidden p-4 bg-zinc-950 text-white flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-200">
              Tax Invoice // #{order.id}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleShareWhatsApp}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center space-x-1.5"
              title="Share Bill via WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send to WhatsApp</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-all flex items-center space-x-1.5"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PRINTABLE INVOICE BODY */}
        <div className="p-6 sm:p-10 space-y-6 text-xs text-zinc-800" id="printable-invoice">
          
          {/* HEADER: BRAND & INVOICE META */}
          <div className="flex flex-col sm:flex-row justify-between items-start pb-6 border-b border-zinc-200 gap-4">
            <div>
              <h1 className="font-black text-2xl tracking-tighter text-zinc-950 uppercase font-display leading-none">
                TEE AND TREND
              </h1>
              <p className="text-[10px] tracking-[0.25em] text-emerald-600 uppercase font-bold font-mono mt-1">
                WEAR YOUR VIBE.
              </p>
              <div className="text-[11px] text-zinc-500 mt-2 space-y-0.5 font-sans leading-relaxed">
                <div>Atelier Raj Solanki</div>
                <div>S.G. Highway, Ahmedabad, Gujarat - 380054</div>
                <div>Email: rajsolanki3813@gmail.com | Concierge: +91 96015 70814</div>
              </div>
            </div>

            <div className="sm:text-right font-mono text-[11px] space-y-1">
              <div className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold inline-block text-[10px] uppercase">
                ✓ Verified Atelier Invoice
              </div>
              <div><span className="text-zinc-500">Invoice No:</span> <strong className="text-zinc-950">INV-{order.id}</strong></div>
              <div><span className="text-zinc-500">Date:</span> <strong className="text-zinc-950">{order.date}</strong></div>
              <div><span className="text-zinc-500">Payment:</span> <strong className="text-zinc-950">{order.paymentMethod || 'Prepaid'}</strong></div>
              <div><span className="text-zinc-500">Tracking AWB:</span> <strong className="text-zinc-950">{order.trackingNumber || 'DELHIVERY-AIR'}</strong></div>
            </div>
          </div>

          {/* BILLED TO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-50 p-4 rounded-xl border border-zinc-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-zinc-400 font-mono tracking-wider block mb-1">
                Billed &amp; Shipped To:
              </span>
              <strong className="text-sm font-bold text-zinc-950 block">{order.customer}</strong>
              <div className="text-xs text-zinc-600 space-y-0.5 mt-1">
                <div>Phone: <strong className="text-zinc-900 font-mono">{order.phone}</strong></div>
                <div>Email: <span className="text-zinc-800">{order.email}</span></div>
                <div>
                  Address: <strong className="text-zinc-900">{[order.address, order.city, order.pincode].filter(Boolean).join(', ')}</strong>
                </div>
              </div>
            </div>

            <div className="sm:text-right flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-zinc-400 font-mono tracking-wider block mb-1">
                Fulfillment Facility:
              </span>
              <div className="text-xs text-zinc-600 space-y-0.5">
                <div>Origin: <strong className="text-zinc-900">Ahmedabad Atelier, India</strong></div>
                <div>Shipping Method: <strong className="text-emerald-700">Express Priority Transit</strong></div>
                <div>Status: <span className="px-2 py-0.5 rounded bg-zinc-200 font-mono font-bold text-[10px] text-zinc-800 uppercase">{order.orderStatus || 'Processing'}</span></div>
              </div>
            </div>
          </div>

          {/* ITEM DETAILS TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-zinc-900 text-zinc-900 text-[11px] uppercase tracking-wider font-mono">
                  <th className="py-2.5 font-bold">#</th>
                  <th className="py-2.5 font-bold">Garment Description</th>
                  <th className="py-2.5 font-bold text-center">Size</th>
                  <th className="py-2.5 font-bold text-center">Qty</th>
                  <th className="py-2.5 font-bold text-right">Unit Rate</th>
                  <th className="py-2.5 font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-xs">
                {items.map((item, idx) => {
                  const qty = Number(item.qty || 1);
                  const rate = Number(item.price || 0);
                  const amount = qty * rate;

                  return (
                    <tr key={idx} className="hover:bg-zinc-50/50">
                      <td className="py-3 font-mono text-zinc-400">{idx + 1}</td>
                      <td className="py-3">
                        <strong className="text-zinc-950 font-bold block">{item.name}</strong>
                        <span className="text-[10px] text-zinc-500 font-mono">100% Bio-Washed Heavyweight Cotton</span>
                      </td>
                      <td className="py-3 text-center font-mono font-bold">{item.size || 'L'}</td>
                      <td className="py-3 text-center font-mono">{qty}</td>
                      <td className="py-3 text-right font-mono">₹{rate.toLocaleString('en-IN')}</td>
                      <td className="py-3 text-right font-mono font-bold text-zinc-950">₹{amount.toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* TOTALS & BREAKDOWN */}
          <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row justify-between items-start gap-4">
            <div className="text-[11px] text-zinc-500 max-w-sm space-y-1">
              <div className="flex items-center space-x-1.5 text-emerald-700 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Prepaid &amp; Confirmed Atelier Order</span>
              </div>
              <p>This is a computer-generated tax invoice issued by TEE AND TREND Atelier. Direct settlement to merchant account.</p>
            </div>

            <div className="w-full sm:w-64 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal:</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Express Shipping:</span>
                <span className="text-emerald-700 font-bold">{delivery === 0 ? 'FREE' : `₹${delivery}`}</span>
              </div>
              <div className="flex justify-between text-base font-black text-zinc-950 pt-2 border-t-2 border-zinc-900">
                <span>Total Paid:</span>
                <span className="text-emerald-700">₹{Number(order.total || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* FOOTER NOTICE */}
          <div className="pt-4 border-t border-zinc-200 text-center text-[10px] text-zinc-400 font-mono">
            Thank you for supporting authentic Indian streetwear craft. Wear Your Vibe.
          </div>

        </div>

        {/* BOTTOM CLOSE BAR (Hidden in Print) */}
        <div className="print:hidden p-4 bg-zinc-50 border-t border-zinc-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-zinc-950 hover:bg-black text-white text-xs font-bold uppercase tracking-wider transition-all"
          >
            Close Bill
          </button>
        </div>

      </div>
    </div>
  );
};
