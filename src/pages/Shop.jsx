import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { initialCategories } from '../data/productsData';
import { SlidersHorizontal, ArrowUpDown, X, Filter, Grid, LayoutGrid } from 'lucide-react';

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

  const [priceRange, setPriceRange] = useState('all'); // 'all' | 'under1600' | '1600to1900' | 'above1900'
  const [columns, setColumns] = useState(4); // 3 or 4

  const fits = ["all", "Oversized Fit", "Boxy Cut", "Relaxed Fit"];

  const filteredAndSortedProducts = useMemo(() => {
    return products.filter((prod) => {
      // Category filter
      if (selectedCategory !== 'all' && prod.category !== selectedCategory) {
        return false;
      }
      // Fit filter
      if (selectedFit !== 'all' && prod.fit !== selectedFit) {
        return false;
      }
      // Price range filter
      if (priceRange === 'under1600' && prod.price >= 1600) return false;
      if (priceRange === '1600to1900' && (prod.price < 1600 || prod.price > 1900)) return false;
      if (priceRange === 'above1900' && prod.price <= 1900) return false;

      // Search query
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
      return 0; // featured default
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* SHOP HEADER */}
      <div className="border-b border-zinc-800 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
            STREETWEAR ARCHIVE
          </span>
          <h1 className="font-display font-black text-4xl sm:text-5xl uppercase tracking-tight text-white mt-1">
            ALL SILHOUETTES
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 font-mono mt-1">
            Engineered 280+ GSM combed French Terry cotton. Pre-shrunk, drop-shoulder silhouettes.
          </p>
        </div>

        {/* ACTIVE PRODUCT COUNT */}
        <div className="flex items-center space-x-3">
          <span className="text-xs font-mono text-zinc-400">
            SHOWING <strong className="text-[#C6FF00]">{filteredAndSortedProducts.length}</strong> GRAILS
          </span>
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-xs font-mono text-zinc-400 hover:text-white underline flex items-center space-x-1"
            >
              <span>Clear Filters</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* FILTER & SORT CONTROLS BAR */}
      <div className="p-4 rounded-xl bg-[#151515] border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        
        {/* Categories Chips */}
        <div className="flex items-center space-x-2 overflow-x-auto py-1 max-w-full scrollbar-none">
          {initialCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded text-xs font-mono font-bold uppercase whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#C6FF00] text-black shadow-md shadow-[#C6FF00]/20'
                  : 'bg-[#1D1D1D] text-zinc-400 hover:text-white border border-zinc-700'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Dropdowns & View toggles */}
        <div className="flex flex-wrap items-center space-x-3">
          
          {/* FIT FILTER */}
          <div className="flex items-center space-x-1.5 text-xs font-mono">
            <span className="text-zinc-500">FIT:</span>
            <select
              value={selectedFit}
              onChange={(e) => setSelectedFit(e.target.value)}
              className="bg-[#1D1D1D] border border-zinc-700 text-zinc-200 text-xs font-mono rounded px-2.5 py-1.5 focus:outline-none focus:border-[#C6FF00]"
            >
              <option value="all">All Fits</option>
              <option value="Oversized Fit">Oversized Fit</option>
              <option value="Boxy Cut">Boxy Cut</option>
              <option value="Relaxed Fit">Relaxed Fit</option>
            </select>
          </div>

          {/* PRICE RANGE FILTER */}
          <div className="flex items-center space-x-1.5 text-xs font-mono">
            <span className="text-zinc-500">PRICE:</span>
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="bg-[#1D1D1D] border border-zinc-700 text-zinc-200 text-xs font-mono rounded px-2.5 py-1.5 focus:outline-none focus:border-[#C6FF00]"
            >
              <option value="all">Any Price</option>
              <option value="under1600">Under ₹1,600</option>
              <option value="1600to1900">₹1,600 - ₹1,900</option>
              <option value="above1900">Above ₹1,900</option>
            </select>
          </div>

          {/* SORT BY */}
          <div className="flex items-center space-x-1.5 text-xs font-mono">
            <span className="text-zinc-500">SORT:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#1D1D1D] border border-zinc-700 text-zinc-200 text-xs font-mono rounded px-2.5 py-1.5 focus:outline-none focus:border-[#C6FF00]"
            >
              <option value="featured">Featured Drops</option>
              <option value="newest">Newest First</option>
              <option value="priceLowHigh">Price: Low to High</option>
              <option value="priceHighLow">Price: High to Low</option>
              <option value="topRated">Top Rated (5.0★)</option>
            </select>
          </div>

        </div>

      </div>

      {/* PRODUCT GRID */}
      {filteredAndSortedProducts.length === 0 ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mx-auto">
            <Filter className="w-8 h-8 text-zinc-500" />
          </div>
          <h3 className="font-display font-bold text-xl text-white">No Drops Match Your Filters</h3>
          <p className="text-xs font-mono text-zinc-400 max-w-sm mx-auto">
            Try adjusting your category, price range, or clearing active filters to see all available grails.
          </p>
          <button
            onClick={clearAllFilters}
            className="px-6 py-2.5 bg-[#C6FF00] text-black font-extrabold text-xs uppercase font-mono rounded transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredAndSortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

    </div>
  );
};
