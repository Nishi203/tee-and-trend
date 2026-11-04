import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Ruler, CheckCircle } from 'lucide-react';

export const SizeGuideModal = () => {
  const { isSizeGuideOpen, setIsSizeGuideOpen, theme } = useStore();
  const [unit, setUnit] = useState('inches'); // 'inches' | 'cm'

  if (!isSizeGuideOpen) return null;

  const measurements = [
    { size: 'S', chestIn: '42', chestCm: '107', lengthIn: '28.5', lengthCm: '72', shoulderIn: '21', shoulderCm: '53' },
    { size: 'M', chestIn: '44', chestCm: '112', lengthIn: '29.5', lengthCm: '75', shoulderIn: '22', shoulderCm: '56' },
    { size: 'L', chestIn: '46', chestCm: '117', lengthIn: '30.5', lengthCm: '77', shoulderIn: '23', shoulderCm: '58' },
    { size: 'XL', chestIn: '48', chestCm: '122', lengthIn: '31.5', lengthCm: '80', shoulderIn: '24', shoulderCm: '61' },
    { size: 'XXL', chestIn: '50', chestCm: '127', lengthIn: '32.5', lengthCm: '83', shoulderIn: '25', shoulderCm: '64' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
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
          <div className="flex items-center space-x-2">
            <Ruler className="w-5 h-5 text-[#C6FF00]" />
            <h3 className="font-display font-extrabold text-base tracking-wider uppercase">
              TEE AND TREND SIZING ARCHITECTURE
            </h3>
          </div>
          <button
            onClick={() => setIsSizeGuideOpen(false)}
            className="p-2 rounded text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="p-6 space-y-6">
          {/* Streetwear Fit Notice */}
          <div className="p-4 rounded bg-[#1D1D1D] border border-zinc-800 text-xs font-mono">
            <p className="text-zinc-300 leading-relaxed">
              <strong className="text-[#C6FF00]">DESIGNED FOR THE STREET:</strong> All TEE AND TREND silhouettes are pre-engineered with an intentional oversized drop-shoulder cut. Order your true size for our signature relaxed streetwear drape. For an ultra-baggy 90s skater look, size up one.
            </p>
          </div>

          {/* UNIT SWITCHER */}
          <div className="flex justify-end space-x-2">
            <button
              onClick={() => setUnit('inches')}
              className={`px-3 py-1 text-xs font-mono font-bold rounded ${
                unit === 'inches' ? 'bg-[#C6FF00] text-black' : 'bg-[#1D1D1D] text-zinc-400 hover:text-white'
              }`}
            >
              INCHES (IN)
            </button>
            <button
              onClick={() => setUnit('cm')}
              className={`px-3 py-1 text-xs font-mono font-bold rounded ${
                unit === 'cm' ? 'bg-[#C6FF00] text-black' : 'bg-[#1D1D1D] text-zinc-400 hover:text-white'
              }`}
            >
              CENTIMETERS (CM)
            </button>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-[#1D1D1D] text-zinc-400">
                  <th className="py-2.5 px-4 font-bold">SIZE</th>
                  <th className="py-2.5 px-4 font-bold">CHEST</th>
                  <th className="py-2.5 px-4 font-bold">LENGTH</th>
                  <th className="py-2.5 px-4 font-bold">SHOULDER DROP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {measurements.map((m) => (
                  <tr key={m.size} className="hover:bg-[#1C1C1C]">
                    <td className="py-3 px-4 font-extrabold text-[#C6FF00]">{m.size}</td>
                    <td className="py-3 px-4">{unit === 'inches' ? `${m.chestIn}"` : `${m.chestCm} cm`}</td>
                    <td className="py-3 px-4">{unit === 'inches' ? `${m.lengthIn}"` : `${m.lengthCm} cm`}</td>
                    <td className="py-3 px-4">{unit === 'inches' ? `${m.shoulderIn}"` : `${m.shoulderCm} cm`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono text-zinc-400 pt-2 border-t border-zinc-800">
            <CheckCircle className="w-4 h-4 text-[#C6FF00]" />
            <span>Pre-shrunk fabric ensures exact dimensions remain unaltered after washing.</span>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-[#111111] border-t border-zinc-800 flex justify-end">
          <button
            onClick={() => setIsSizeGuideOpen(false)}
            className="px-5 py-2 bg-[#C6FF00] hover:bg-[#b0ea00] text-black text-xs font-mono font-bold uppercase rounded transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
