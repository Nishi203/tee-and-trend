import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Ruler, CheckCircle } from 'lucide-react';

export const SizeGuideModal = () => {
  const { isSizeGuideOpen, setIsSizeGuideOpen } = useStore();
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
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-white text-gray-900 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-4 sm:p-5 border-b border-gray-200 flex items-center justify-between bg-white">
          <div className="flex items-center space-x-2">
            <Ruler className="w-5 h-5 text-blue-600" />
            <h3 className="font-extrabold text-base text-gray-900">
              TEE AND TREND Sizing Chart &amp; Fit Guide
            </h3>
          </div>
          <button
            onClick={() => setIsSizeGuideOpen(false)}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="p-6 space-y-5">
          {/* Streetwear Fit Notice */}
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs">
            <p className="text-gray-700 leading-relaxed">
              <strong className="text-blue-700">DESIGNED FOR STREETWEAR:</strong> All TEE AND TREND silhouettes are engineered with an intentional oversized drop-shoulder cut. Order your regular size for our signature relaxed street drape. For a standard regular fit, size down one.
            </p>
          </div>

          {/* UNIT SWITCHER */}
          <div className="flex justify-end space-x-2">
            <button
              onClick={() => setUnit('inches')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                unit === 'inches' ? 'bg-blue-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Inches (IN)
            </button>
            <button
              onClick={() => setUnit('cm')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                unit === 'cm' ? 'bg-blue-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Centimeters (CM)
            </button>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[11px]">
                <tr>
                  <th className="p-3">Size</th>
                  <th className="p-3">Chest Width ({unit})</th>
                  <th className="p-3">Body Length ({unit})</th>
                  <th className="p-3">Shoulder Drop ({unit})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-800">
                {measurements.map((m) => (
                  <tr key={m.size} className="hover:bg-blue-50/50">
                    <td className="p-3 font-black text-gray-900">{m.size}</td>
                    <td className="p-3">{unit === 'inches' ? m.chestIn : m.chestCm}</td>
                    <td className="p-3">{unit === 'inches' ? m.lengthIn : m.lengthCm}</td>
                    <td className="p-3">{unit === 'inches' ? m.shoulderIn : m.shoulderCm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span>Pre-shrunk fabric ensures measurements won&apos;t change after washing.</span>
          </div>
        </div>

      </div>
    </div>
  );
};
