import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { Search, X, ArrowRight, Flame, TrendingUp } from 'lucide-react';

export const SearchModal = () => {
  const { 
    isSearchOpen, 
    setIsSearchOpen, 
    products, 
    navigateTo, 
    theme,
    setSelectedCategory 
  } = useStore();

  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [isSearchOpen]);

  // Keyboard shortcut listener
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
        p.gsm.toLowerCase().includes(query.toLowerCase())
      );

  const trendingTags = [
    "Acid Wash",
    "Cyber Distortion",
    "280 GSM",
    "Heavyweight Basics",
    "Boxy Cut",
    "Limited Edition"
  ];

  const handleSelectProduct = (product) => {
    setIsSearchOpen(false);
    navigateTo('product-detail', product);
  };

  const handleSelectTag = (tag) => {
    setQuery(tag);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-md">
      <div 
        className={`w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden border transition-all ${
          theme === 'dark' 
            ? 'bg-[#151515] border-[#2A2A2A] text-white' 
            : 'bg-white border-zinc-200 text-black'
        }`}
      >
        {/* INPUT HEADER */}
        <div className="p-4 border-b border-zinc-800 flex items-center space-x-3">
          <Search className="w-5 h-5 text-[#C6FF00]" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search drops, heavyweight silhouettes, GSM, or fits..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-sm md:text-base font-medium focus:outline-none placeholder-zinc-500"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="px-2 py-1 text-xs font-mono bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300 transition-colors"
          >
            ESC
          </button>
        </div>

        {/* TRENDING TAGS */}
        <div className="p-4 bg-[#111111] border-b border-zinc-800/80">
          <div className="flex items-center space-x-2 text-[11px] font-mono text-zinc-400 mb-2">
            <TrendingUp className="w-3.5 h-3.5 text-[#C6FF00]" />
            <span>POPULAR STREET SEARCHES:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {trendingTags.map((tag) => (
              <button
                key={tag}
                onClick={() => handleSelectTag(tag)}
                className="px-2.5 py-1 text-xs font-mono rounded bg-[#1D1D1D] hover:bg-[#252525] border border-zinc-700 hover:border-[#C6FF00] text-zinc-300 hover:text-white transition-colors"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* RESULTS */}
        <div className="max-h-96 overflow-y-auto p-4">
          {query.trim() === '' ? (
            <div className="py-8 text-center">
              <p className="text-xs font-mono text-zinc-500">
                Type above to discover TEE AND TREND streetwear grails.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-zinc-300 mb-1">
                No matching drops found for "{query}"
              </p>
              <p className="text-xs font-mono text-zinc-500">
                Try searching for 'Oversized', 'Acid', or browse all collections.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-2">
                FOUND {filteredProducts.length} PRODUCTS
              </div>
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectProduct(p)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[#1D1D1D] border border-transparent hover:border-zinc-700 cursor-pointer transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-12 h-14 object-cover rounded bg-black"
                    />
                    <div>
                      <h4 className="font-display font-bold text-xs sm:text-sm text-white hover:text-[#C6FF00]">
                        {p.name}
                      </h4>
                      <div className="flex items-center space-x-2 text-[11px] font-mono text-zinc-400 mt-0.5">
                        <span>{p.category}</span>
                        <span>•</span>
                        <span className="text-[#C6FF00]">{p.gsm.split(' ')[0]} GSM</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="font-mono font-bold text-sm text-[#C6FF00]">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                    <ArrowRight className="w-4 h-4 text-zinc-500" />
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
