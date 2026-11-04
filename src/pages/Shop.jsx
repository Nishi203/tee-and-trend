import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { initialCategories } from '../data/productsData';
import { SlidersHorizontal, ArrowUpDown, X, Filter } from 'lucide-react';

export const Shop = () => {
  const { 
    products, 
    theme, 
    selectedCategory, 
    setSelectedCategory, 
    selectedFit, 
    setSelectedFit,
    sortBy, 
    setSortBy,
    searchQuery,
    setSearchQuery,
    t 
  } = useStore();

  const [priceRange, setPriceRange] = useState('all');
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  const filteredAndSortedProducts = useMemo(() => {
    return products.filter((prod) => {
      if (selectedCategory !== 'all' && prod.category !== selectedCategory) return false;
      if (selectedFit !== 'all' && prod.fit !== selectedFit) return false;
      if (priceRange === 'under1600' && prod.price >= 1600) return false;
      if (priceRange === '1600to1900' && (prod.price < 1600 || prod.price > 1900)) return false;
      if (priceRange === 'above1900' && prod.price <= 1900) return false;

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          prod.name.toLowerCase().includes(q) ||
          prod.category.toLowerCase().includes(q) ||
          prod.description.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'priceLowHigh') return a.price - b.price;
      if (sortBy === 'priceHighLow') return b.price - a.price;
      if (sortBy === 'newest') return (b.isNewDrop ? 1 : 0) - (a.isNewDrop ? 1 : 0);
      if (sortBy === 'topRated') return b.rating - a.rating;
      return 0;
    });
  }, [products, selectedCategory, selectedFit, priceRange, searchQuery, sortBy]);

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSelectedFit('all');
    setPriceRange('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  const hasActiveFilters = selectedCategory !== 'all' || selectedFit !== 'all' || priceRange !== 'all' || searchQuery !== '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      
      {/* MONUMENTAL SHOP HEADER */}
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-black">
            [ ATELIER CATALOGUE // 2026 ]
          </span>
          <h1 className="font-bebas text-5xl sm:text-7xl text-white tracking-wider uppercase leading-none mt-1">
            ALL SILHOUETTES
          </h1>
          <p className="text-xs font-mono text-zinc-400 mt-1 max-w-md">
            Heavyweight 280+ GSM combed French Terry cotton. Engineered drop shoulders and reinforced non-sag collars.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono">
          <span className="text-zinc-500">
            SHOWING <strong className="text-[#C6FF00] font-black">{filteredAndSortedProducts.length}</strong> GRAILS
          </span>
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-zinc-400 hover:text-white underline text-[11px] flex items-center space-x-1"
            >
              <span>RESET</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* MINIMALIST CATEGORY CAPSULES BAR */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        
        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto py-1 scrollbar-none">
          {initialCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-[#C6FF00] text-black shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Filter Toggle & Sorting */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          <button
            onClick={() => setShowFilterDrawer(!showFilterDrawer)}
            className={`px-3 py-1.5 border font-mono font-bold flex items-center space-x-1.5 transition-colors ${
              showFilterDrawer || hasActiveFilters
                ? 'border-[#C6FF00] text-[#C6FF00] bg-[#C6FF00]/10'
                : 'border-white/15 text-zinc-400 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>FILTERS {hasActiveFilters ? '●' : ''}</span>
          </button>

          <div className="flex items-center space-x-1 border border-white/15 px-2 py-1 bg-white/5">
            <span className="text-zinc-500 text-[10px]">SORT:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-white text-xs font-mono font-bold focus:outline-none cursor-pointer"
            >
              <option value="featured" className="bg-[#111]">Featured</option>
              <option value="newest" className="bg-[#111]">Newest</option>
              <option value="priceLowHigh" className="bg-[#111]">Price: Low → High</option>
              <option value="priceHighLow" className="bg-[#111]">Price: High → Low</option>
              <option value="topRated" className="bg-[#111]">Top Rated</option>
            </select>
          </div>
        </div>

      </div>

      {/* EXPANDABLE FILTER ROW */}
      {showFilterDrawer && (
        <div className="p-5 border border-white/10 bg-[#111111] grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs font-mono">
          
          <div>
            <label className="block text-zinc-500 uppercase tracking-widest text-[10px] mb-2 font-black">
              SILHOUETTE FIT
            </label>
            <div className="flex flex-wrap gap-2">
              {["all", "Oversized Fit", "Boxy Cut", "Relaxed Fit"].map((fit) => (
                <button
                  key={fit}
                  onClick={() => setSelectedFit(fit)}
                  className={`px-2.5 py-1 text-[11px] border transition-colors ${
                    selectedFit === fit
                      ? 'border-[#C6FF00] text-[#C6FF00] font-bold bg-[#C6FF00]/10'
                      : 'border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  {fit === 'all' ? 'All Fits' : fit}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-zinc-500 uppercase tracking-widest text-[10px] mb-2 font-black">
              PRICE BRACKET
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'under1600', label: 'Under ₹1,600' },
                { id: '1600to1900', label: '₹1,600 - ₹1,900' },
                { id: 'above1900', label: 'Above ₹1,900' }
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPriceRange(p.id)}
                  className={`px-2.5 py-1 text-[11px] border transition-colors ${
                    priceRange === p.id
                      ? 'border-[#C6FF00] text-[#C6FF00] font-bold bg-[#C6FF00]/10'
                      : 'border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end justify-start sm:justify-end">
            <button
              onClick={clearAllFilters}
              className="px-4 py-2 bg-white/10 hover:bg-white text-black hover:text-black font-bold uppercase text-[11px] transition-colors"
            >
              Clear All Filters
            </button>
          </div>

        </div>
      )}

      {/* SEAMLESS LUXURY PRODUCT GRID */}
      {filteredAndSortedProducts.length === 0 ? (
        <div className="py-24 text-center space-y-4 border border-white/10 bg-[#111]">
          <h3 className="font-bebas text-3xl text-white tracking-wider uppercase">NO MATCHING SILHOUETTES</h3>
          <p className="text-xs font-mono text-zinc-400 max-w-sm mx-auto">
            Try adjusting your search criteria or reset filters to browse the entire drop archive.
          </p>
          <button
            onClick={clearAllFilters}
            className="px-6 py-2.5 bg-[#C6FF00] text-black font-mono font-black text-xs uppercase"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {filteredAndSortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

    </div>
  );
};
