import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Ruler, CheckCircle, Info } from 'lucide-react';

export const SizeGuideModal = () => {
  const { isSizeGuideOpen, setIsSizeGuideOpen } = useStore();
  const [unit, setUnit] = useState('inches');

  if (!isSizeGuideOpen) return null;

  const measurements = [
    { size: 'S', chestIn: '42', chestCm: '107', lengthIn: '28.5', lengthCm: '72', shoulderIn: '21', shoulderCm: '53' },
    { size: 'M', chestIn: '44', chestCm: '112', lengthIn: '29.5', lengthCm: '75', shoulderIn: '22', shoulderCm: '56' },
    { size: 'L', chestIn: '46', chestCm: '117', lengthIn: '30.5', lengthCm: '77', shoulderIn: '23', shoulderCm: '58' },
    { size: 'XL', chestIn: '48', chestCm: '122', lengthIn: '31.5', lengthCm: '80', shoulderIn: '24', shoulderCm: '61' },
    { size: 'XXL', chestIn: '50', chestCm: '127', lengthIn: '32.5', lengthCm: '83', shoulderIn: '25', shoulderCm: '64' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 bg-white text-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-950 text-white">
          <div className="flex items-center space-x-2.5">
            <Ruler className="w-5 h-5 text-emerald-400" />
            <h3 className="font-extrabold text-sm uppercase tracking-wider">
              TEE AND TREND Sizing Chart
            </h3>
          </div>
          <button
            onClick={() => setIsSizeGuideOpen(false)}
            className="p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="p-6 space-y-5">
          {/* Notice Banner */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs flex items-start space-x-2.5">
            <Info className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <p className="text-zinc-700 leading-relaxed">
              <strong className="text-emerald-800">DESIGNED FOR STREETWEAR:</strong> All TEE AND TREND silhouettes feature an intentional oversized drop-shoulder boxy cut. Order your regular size for our signature relaxed street drape. For a standard regular fit, size down one.
            </p>
          </div>

          {/* UNIT SWITCHER */}
          <div className="flex justify-end">
            <div className="flex border border-zinc-200 rounded-xl overflow-hidden">
              {['inches', 'cm'].map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-colors ${
                    unit === u 
                      ? 'bg-zinc-950 text-white' 
                      : 'bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  {u === 'inches' ? 'Inches (IN)' : 'Centimeters (CM)'}
                </button>
              ))}
            </div>
          </div>

          {/* SIZE TABLE */}
          <div className="overflow-x-auto rounded-2xl border border-zinc-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 text-zinc-200 font-mono font-bold uppercase text-[10px] tracking-widest">
                <tr>
                  <th className="p-3.5">SIZE</th>
                  <th className="p-3.5">CHEST WIDTH ({unit === 'inches' ? 'IN' : 'CM'})</th>
                  <th className="p-3.5">BODY LENGTH ({unit === 'inches' ? 'IN' : 'CM'})</th>
                  <th className="p-3.5">SHOULDER DROP ({unit === 'inches' ? 'IN' : 'CM'})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-800">
                {measurements.map((m, idx) => (
                  <tr key={m.size} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-zinc-50'} hover:bg-zinc-100 transition-colors`}>
                    <td className="p-3.5 font-black text-zinc-950 font-mono text-sm">{m.size}</td>
                    <td className="p-3.5 font-mono">{unit === 'inches' ? m.chestIn : m.chestCm}</td>
                    <td className="p-3.5 font-mono">{unit === 'inches' ? m.lengthIn : m.lengthCm}</td>
                    <td className="p-3.5 font-mono">{unit === 'inches' ? m.shoulderIn : m.shoulderCm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center space-x-2 text-xs text-zinc-500 font-mono">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Double bio-washed pre-shrunk fabric — measurements remain consistent after washing.</span>
          </div>
        </div>

      </div>
    </div>
  );
};
