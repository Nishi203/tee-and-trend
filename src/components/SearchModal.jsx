import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { Search, X, ArrowRight, Flame, TrendingUp } from 'lucide-react';

export const SearchModal = () => {
  const { 
    isSearchOpen, 
    setIsSearchOpen, 
    products, 
    navigateTo, 
    setSelectedCategory 
  } = useStore();

  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const filteredProducts = query.trim() === ''
    ? []
    : products.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        p.fit.toLowerCase().includes(query.toLowerCase()) ||
        (p.gsm && p.gsm.toLowerCase().includes(query.toLowerCase()))
      );

  const trendingTags = [
    "Oversized",
    "Acid Wash",
    "Graphic Back-Print",
    "Under ₹999",
    "280 GSM",
    "Cyber Distortion"
  ];

  const handleSelectProduct = (product) => {
    setIsSearchOpen(false);
    navigateTo('product-detail', product);
  };

  const handleSelectTag = (tag) => {
    setQuery(tag);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-gray-200 bg-white text-gray-900">
        
        {/* INPUT HEADER */}
        <div className="p-4 border-b border-gray-200 flex items-center space-x-3 bg-white">
          <Search className="w-5 h-5 text-blue-600" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search oversized tees, graphics, acid wash, fits, or prices..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-sm md:text-base font-semibold focus:outline-none placeholder-gray-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-gray-400 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="px-2.5 py-1 text-xs font-mono bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
          >
            ESC
          </button>
        </div>

        {/* TRENDING TAGS */}
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center space-x-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
            <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
            <span>POPULAR STREET SEARCHES:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {trendingTags.map((tag) => (
              <button
                key={tag}
                onClick={() => handleSelectTag(tag)}
                className="px-3 py-1 text-xs font-medium rounded-lg bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-500 text-gray-700 hover:text-blue-600 transition-colors shadow-2xs"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* RESULTS */}
        <div className="max-h-96 overflow-y-auto p-4">
          {query.trim() === '' ? (
            <div className="py-8 text-center text-xs text-gray-400">
              Type above to discover TEE AND TREND streetwear drops.
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-gray-800 mb-1">
                No matching drops found for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-gray-400">
                Try searching for &apos;Oversized&apos;, &apos;Acid&apos;, or &apos;Graphic&apos;.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                FOUND {filteredProducts.length} PRODUCTS
              </div>
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectProduct(p)}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-blue-50/50 border border-gray-100 hover:border-blue-200 cursor-pointer transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-12 h-14 object-cover rounded-lg bg-gray-100"
                    />
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-gray-900 hover:text-blue-600">
                        {p.name}
                      </h4>
                      <div className="flex items-center space-x-2 text-[11px] text-gray-500 mt-0.5">
                        <span>{p.category}</span>
                        <span>•</span>
                        <span className="text-green-700 font-semibold">{p.gsm?.split(' ')[0]} GSM</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="font-extrabold text-sm text-gray-900">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
