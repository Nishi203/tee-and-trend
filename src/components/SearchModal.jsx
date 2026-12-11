import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Search, ArrowRight, TrendingUp, Flame } from 'lucide-react';

export const SearchModal = () => {
  const { 
    isSearchOpen, 
    setIsSearchOpen, 
    products, 
    navigateTo, 
    setSelectedCategory,
    setSearchQuery
  } = useStore();

  const [query, setQuery] = useState('');
  const inputRef = React.useRef(null);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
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
        (p.fit && p.fit.toLowerCase().includes(query.toLowerCase())) ||
        (p.gsm && p.gsm.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 8);

  const trendingTags = [
    'Oversized Tees',
    'Spider Hoodie',
    'Stallion Polo',
    'Under ₹999',
    '340 GSM',
    'F1 Racing Tee',
    'Sand Beige'
  ];

  const handleSelectProduct = (product) => {
    setIsSearchOpen(false);
    setQuery('');
    navigateTo('product-detail', product);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchQuery(query.trim());
      setIsSearchOpen(false);
      setQuery('');
      navigateTo('shop');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-zinc-200 bg-white text-zinc-900">
        
        {/* SEARCH INPUT */}
        <form onSubmit={handleSearchSubmit}>
          <div className="p-4 flex items-center space-x-3 border-b border-zinc-200 bg-white">
            <Search className="w-5 h-5 text-zinc-500 flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search oversized tees, hoodies, polo, fabric weight..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent border-none text-sm font-semibold focus:outline-none placeholder-zinc-400 text-zinc-950"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-1 text-zinc-400 hover:text-zinc-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex px-2.5 py-1 text-[10px] font-mono bg-zinc-100 hover:bg-zinc-200 rounded-lg text-zinc-500 font-bold border border-zinc-200 cursor-pointer" onClick={() => setIsSearchOpen(false)}>
              ESC
            </kbd>
          </div>
        </form>

        {/* TRENDING QUICK TAGS */}
        {!query && (
          <div className="p-4 bg-zinc-50 border-b border-zinc-200 space-y-2">
            <div className="flex items-center space-x-2 text-[11px] font-mono font-bold text-zinc-500 uppercase tracking-wider">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Trending Searches</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {trendingTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-zinc-200 hover:border-zinc-900 text-xs font-bold text-zinc-700 hover:text-zinc-950 transition-all font-mono"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SEARCH RESULTS */}
        {filteredProducts.length > 0 && (
          <div className="max-h-96 overflow-y-auto divide-y divide-zinc-100">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => handleSelectProduct(product)}
                className="w-full flex items-center space-x-4 p-4 hover:bg-zinc-50 transition-colors text-left group"
              >
                <div className="w-14 h-16 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0 border border-zinc-200">
                  <img
                    src={product.images?.[0] || '/images/tee-f1-beige.jpeg'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-zinc-500 uppercase tracking-wider">{product.category}</p>
                  <p className="text-sm font-bold text-zinc-950 leading-snug truncate">{product.name}</p>
                  <div className="flex items-center space-x-2 mt-0.5">
                    <span className="text-sm font-black font-mono text-zinc-950">₹{Number(product.price).toLocaleString('en-IN')}</span>
                    {product.originalPrice > product.price && (
                      <span className="text-xs text-zinc-400 line-through font-mono">₹{Number(product.originalPrice).toLocaleString('en-IN')}</span>
                    )}
                    {product.discount && (
                      <span className="text-[11px] font-bold text-emerald-600 font-mono">{product.discount}</span>
                    )}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-950 transition-colors flex-shrink-0" />
              </button>
            ))}
          </div>
        )}

        {/* NO RESULTS */}
        {query && filteredProducts.length === 0 && (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-bold text-zinc-700">No products found for &ldquo;{query}&rdquo;</p>
            <p className="text-xs text-zinc-500">Try searching by category, fabric weight, or fit type.</p>
          </div>
        )}

        {/* QUICK CATEGORY ACTIONS */}
        {!query && (
          <div className="p-4 border-t border-zinc-200 bg-white">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 mb-3">Browse Silhouettes</p>
            <div className="grid grid-cols-2 gap-2">
              {['Oversized Tees', 'Hoodies', 'Polo T-Shirts', 'Sweatshirts'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setIsSearchOpen(false);
                    navigateTo('shop');
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 hover:border-zinc-900 text-xs font-bold text-zinc-800 hover:text-zinc-950 transition-all group bg-zinc-50 hover:bg-white"
                >
                  <span>{cat}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
