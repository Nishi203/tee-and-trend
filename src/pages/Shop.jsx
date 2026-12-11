import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { 
  SlidersHorizontal, 
  ArrowUpDown, 
  X, 
  Filter, 
  Star, 
  Check, 
  ChevronRight,
  ShieldCheck,
  Tag,
  Layers
} from 'lucide-react';

export const Shop = () => {
  const { 
    products, 
    selectedCategory, 
    setSelectedCategory, 
    selectedFit, 
    setSelectedFit,
    sortBy, 
    setSortBy,
    searchQuery,
    setSearchQuery,
    navigateTo 
  } = useStore();

  const [priceRange, setPriceRange] = useState('all');
  const [selectedGsm, setSelectedGsm] = useState('all');
  const [selectedSize, setSelectedSize] = useState('all');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Extract unique categories dynamically
  const distinctCategories = useMemo(() => {
    return ['all', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    return products.filter((prod) => {
      // Category filter
      if (selectedCategory === 'under-999') {
        if (prod.price > 999) return false;
      } else if (selectedCategory !== 'all' && prod.category !== selectedCategory) {
        return false;
      }

      // Fit filter
      if (selectedFit !== 'all' && prod.fit !== selectedFit) return false;

      // GSM filter
      if (selectedGsm !== 'all') {
        if (!prod.gsm || !prod.gsm.toLowerCase().includes(selectedGsm.toLowerCase())) {
          return false;
        }
      }

      // Size filter
      if (selectedSize !== 'all') {
        if (!prod.sizes || !prod.sizes.includes(selectedSize)) {
          return false;
        }
      }

      // Price range filter
      if (priceRange === 'under1000' && prod.price > 1000) return false;
      if (priceRange === '1000to1500' && (prod.price < 1000 || prod.price > 1500)) return false;
      if (priceRange === 'above1500' && prod.price < 1500) return false;

      // Search query filter
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          prod.name.toLowerCase().includes(q) ||
          prod.category.toLowerCase().includes(q) ||
          (prod.fit && prod.fit.toLowerCase().includes(q)) ||
          (prod.gsm && prod.gsm.toLowerCase().includes(q)) ||
          (prod.description && prod.description.toLowerCase().includes(q))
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
  }, [products, selectedCategory, selectedFit, selectedGsm, selectedSize, priceRange, searchQuery, sortBy]);

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSelectedFit('all');
    setSelectedGsm('all');
    setSelectedSize('all');
    setPriceRange('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  const hasActiveFilters = 
    selectedCategory !== 'all' || 
    selectedFit !== 'all' || 
    selectedGsm !== 'all' ||
    selectedSize !== 'all' ||
    priceRange !== 'all' || 
    searchQuery !== '';

  return (
    <div className="bg-white min-h-screen py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* BREADCRUMB */}
        <div className="text-xs text-zinc-500 mb-4 flex items-center space-x-2 font-mono">
          <button onClick={() => navigateTo('home')} className="hover:text-black transition-colors">Home</button>
          <ChevronRight className="w-3 h-3 text-zinc-400" />
          <span className="text-zinc-900 font-bold uppercase">Streetwear Atelier Catalog</span>
          {searchQuery && (
            <>
              <ChevronRight className="w-3 h-3 text-zinc-400" />
              <span className="text-emerald-600 font-bold">&ldquo;{searchQuery}&rdquo;</span>
            </>
          )}
        </div>

        {/* TOP CONTROL BAR (Catalog Title & Sort Selector) */}
        <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-4 sm:p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-600 mb-0.5">
              AUTUMN-WINTER ATELIER COLLECTION
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-zinc-950 font-display">
              {selectedCategory === 'all' ? 'All Streetwear Silhouettes' : selectedCategory}
            </h1>
            <p className="text-xs text-zinc-500 mt-1 font-mono">
              Displaying <strong className="text-zinc-900">{filteredAndSortedProducts.length}</strong> authenticated garments • 100% Combed Cotton 240+ GSM
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden flex items-center space-x-1.5 py-2 px-3.5 rounded-xl border border-zinc-300 text-xs font-bold uppercase tracking-wider text-zinc-900 bg-white"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters {hasActiveFilters && '•'}</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-zinc-500 font-mono font-semibold hidden sm:inline uppercase text-[11px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white border border-zinc-300 rounded-xl py-2 px-3 text-xs font-bold font-mono text-zinc-900 focus:outline-none focus:border-black cursor-pointer shadow-xs"
              >
                <option value="featured">Featured Drops</option>
                <option value="priceLowHigh">Price: Low to High</option>
                <option value="priceHighLow">Price: High to Low</option>
                <option value="newest">Newest Releases</option>
                <option value="topRated">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* MAIN LAYOUT: SIDEBAR FILTERS + PRODUCT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* SIDEBAR DESKTOP FILTERS (3 Cols) */}
          <aside className={`lg:col-span-3 space-y-6 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-6">
              
              {/* Header with Clear Button */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900 flex items-center space-x-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-700" />
                  <span>Catalog Filters</span>
                </span>
                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="text-[11px] font-mono font-bold text-red-600 hover:underline"
                  >
                    Reset All
                  </button>
                )}
              </div>

              {/* 1. Category Silhouettes */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 block">
                  Silhouette Category
                </label>
                <div className="space-y-1">
                  {distinctCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-between ${
                        selectedCategory === cat
                          ? 'bg-zinc-950 text-white'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-black'
                      }`}
                    >
                      <span>{cat === 'all' ? 'All Silhouettes' : cat}</span>
                      <span className="text-[10px] font-mono opacity-60">
                        {cat === 'all' 
                          ? products.length 
                          : products.filter(p => p.category === cat).length}
                      </span>
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedCategory('under-999')}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-between ${
                      selectedCategory === 'under-999'
                        ? 'bg-emerald-600 text-white'
                        : 'text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <span>Under ₹999 Drops</span>
                    <span className="text-[10px] font-mono opacity-80">
                      {products.filter(p => p.price <= 999).length}
                    </span>
                  </button>
                </div>
              </div>

              {/* 2. GSM Fabric Weight Filter */}
              <div className="space-y-2 pt-3 border-t border-zinc-100">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 block">
                  Fabric Weight (GSM)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'All GSM', value: 'all' },
                    { label: '240 GSM', value: '240' },
                    { label: '260 GSM', value: '260' },
                    { label: '320 GSM', value: '320' },
                    { label: '340+ GSM', value: '340' },
                  ].map((g) => (
                    <button
                      key={g.value}
                      onClick={() => setSelectedGsm(g.value)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-mono font-bold border transition-colors ${
                        selectedGsm === g.value
                          ? 'bg-zinc-950 text-white border-zinc-950'
                          : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Fit Silhouette Filter */}
              <div className="space-y-2 pt-3 border-t border-zinc-100">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 block">
                  Fit Type
                </label>
                <div className="space-y-1">
                  {[
                    { label: 'All Cuts', value: 'all' },
                    { label: 'Oversized Fit (Drop Shoulder)', value: 'Oversized Fit' },
                    { label: 'Boxy Cut', value: 'Boxy Cut' },
                    { label: 'Regular Fit', value: 'Regular Fit' }
                  ].map((f) => (
                    <button
                      key={f.value}
                      onClick={() => setSelectedFit(f.value)}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        selectedFit === f.value
                          ? 'bg-zinc-950 text-white'
                          : 'text-zinc-600 hover:bg-zinc-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Size Filter */}
              <div className="space-y-2 pt-3 border-t border-zinc-100">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 block">
                  Available Size
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`w-9 h-9 rounded-lg text-xs font-mono font-bold border transition-colors flex items-center justify-center ${
                        selectedSize === sz
                          ? 'bg-zinc-950 text-white border-zinc-950'
                          : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {sz === 'all' ? 'All' : sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Price Filter */}
              <div className="space-y-2 pt-3 border-t border-zinc-100">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 block">
                  Price Filter
                </label>
                <div className="space-y-1">
                  {[
                    { label: 'All Prices', value: 'all' },
                    { label: 'Under ₹1,000', value: 'under1000' },
                    { label: '₹1,000 to ₹1,500', value: '1000to1500' },
                    { label: 'Above ₹1,500', value: 'above1500' },
                  ].map((p) => (
                    <button
                      key={p.value}
                      onClick={() => setPriceRange(p.value)}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        priceRange === p.value
                          ? 'bg-zinc-950 text-white'
                          : 'text-zinc-600 hover:bg-zinc-100'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </aside>

          {/* MAIN PRODUCT CATALOG GRID (9 Cols) */}
          <main className="lg:col-span-9">
            {filteredAndSortedProducts.length === 0 ? (
              <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-500 mx-auto font-mono text-lg font-black">
                  Ø
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-lg text-zinc-950">No Silhouettes Found</h3>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                    No products matched your exact filter combinations. Try clearing some filters.
                  </p>
                </div>
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 rounded-xl bg-zinc-950 text-white font-bold text-xs uppercase tracking-wider"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {filteredAndSortedProducts.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>
            )}
          </main>

        </div>

      </div>
    </div>
  );
};
