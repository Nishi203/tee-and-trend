import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { initialCategories } from '../data/productsData';
import { 
  SlidersHorizontal, 
  ArrowUpDown, 
  X, 
  Filter, 
  Star, 
  Check, 
  ChevronRight,
  ShieldCheck,
  Tag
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
  const [minRating, setMinRating] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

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

      // Price range filter
      if (priceRange === 'under1000' && prod.price > 1000) return false;
      if (priceRange === '1000to1500' && (prod.price < 1000 || prod.price > 1500)) return false;
      if (priceRange === '1500to2000' && (prod.price < 1500 || prod.price > 2000)) return false;
      if (priceRange === 'above2000' && prod.price <= 2000) return false;

      // Rating filter
      if (minRating > 0 && prod.rating < minRating) return false;

      // Search query filter
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          prod.name.toLowerCase().includes(q) ||
          prod.category.toLowerCase().includes(q) ||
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
  }, [products, selectedCategory, selectedFit, priceRange, minRating, searchQuery, sortBy]);

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSelectedFit('all');
    setPriceRange('all');
    setMinRating(0);
    setSearchQuery('');
    setSortBy('featured');
  };

  const hasActiveFilters = 
    selectedCategory !== 'all' || 
    selectedFit !== 'all' || 
    priceRange !== 'all' || 
    minRating > 0 || 
    searchQuery !== '';

  return (
    <div className="bg-[#F1F2F4] min-h-screen py-5">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* BREADCRUMB */}
        <div className="text-xs text-gray-500 mb-3 flex items-center space-x-1.5">
          <button onClick={() => navigateTo('home')} className="hover:text-blue-600">Home</button>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="text-gray-900 font-semibold">Streetwear Catalog</span>
          {searchQuery && (
            <>
              <ChevronRight className="w-3 h-3 text-gray-400" />
              <span className="text-blue-600 font-semibold">&ldquo;{searchQuery}&rdquo;</span>
            </>
          )}
        </div>

        {/* TOP FILTER & SORT CONTROL BAR */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
              TEE AND TREND Streetwear
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Showing <strong className="text-gray-900">{filteredAndSortedProducts.length}</strong> items • 100% Cotton 240+ GSM
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden flex items-center space-x-1.5 py-2 px-3 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 bg-gray-50"
            >
              <Filter className="w-4 h-4 text-blue-600" />
              <span>Filters</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-gray-500 font-semibold hidden sm:inline">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-gray-50 border border-gray-300 rounded-lg py-2 px-3 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="featured">Featured / Recommended</option>
                <option value="priceLowHigh">Price: Low to High</option>
                <option value="priceHighLow">Price: High to Low</option>
                <option value="topRated">Customer Rating (Highest)</option>
                <option value="newest">Newest Drops</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs font-bold text-red-600 hover:text-red-700 underline flex items-center space-x-1"
              >
                <span>Clear</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* MAIN LAYOUT: SIDEBAR + PRODUCT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          
          {/* LEFT SIDEBAR: FILTERS (Amazon/Flipkart Style) */}
          <aside className={`lg:block ${showMobileFilters ? 'block' : 'hidden'} space-y-4`}>
            
            {/* Categories Box */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-100 pb-2 mb-3">
                Categories
              </h3>
              <div className="space-y-1.5 text-xs">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`w-full text-left py-1.5 px-2 rounded-lg transition-colors flex items-center justify-between ${
                    selectedCategory === 'all'
                      ? 'bg-blue-50 font-bold text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span>All Streetwear</span>
                  <span className="text-gray-400 font-mono text-[10px]">{products.length}</span>
                </button>

                <button
                  onClick={() => setSelectedCategory('Oversized')}
                  className={`w-full text-left py-1.5 px-2 rounded-lg transition-colors flex items-center justify-between ${
                    selectedCategory === 'Oversized'
                      ? 'bg-blue-50 font-bold text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span>Oversized Tees</span>
                  <span className="text-gray-400 font-mono text-[10px]">
                    {products.filter(p => p.category === 'Oversized').length}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedCategory('Graphic Back-Print')}
                  className={`w-full text-left py-1.5 px-2 rounded-lg transition-colors flex items-center justify-between ${
                    selectedCategory === 'Graphic Back-Print'
                      ? 'bg-blue-50 font-bold text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span>Graphic Back-Prints</span>
                  <span className="text-gray-400 font-mono text-[10px]">
                    {products.filter(p => p.category === 'Graphic Back-Print').length}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedCategory('Acid Wash')}
                  className={`w-full text-left py-1.5 px-2 rounded-lg transition-colors flex items-center justify-between ${
                    selectedCategory === 'Acid Wash'
                      ? 'bg-blue-50 font-bold text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span>Acid Wash &amp; Vintage</span>
                  <span className="text-gray-400 font-mono text-[10px]">
                    {products.filter(p => p.category === 'Acid Wash').length}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedCategory('Heavyweight Basics')}
                  className={`w-full text-left py-1.5 px-2 rounded-lg transition-colors flex items-center justify-between ${
                    selectedCategory === 'Heavyweight Basics'
                      ? 'bg-blue-50 font-bold text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span>Heavyweight 240+ GSM</span>
                  <span className="text-gray-400 font-mono text-[10px]">
                    {products.filter(p => p.category === 'Heavyweight Basics').length}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedCategory('under-999')}
                  className={`w-full text-left py-1.5 px-2 rounded-lg transition-colors flex items-center justify-between ${
                    selectedCategory === 'under-999'
                      ? 'bg-red-50 font-bold text-red-600'
                      : 'text-red-700 hover:bg-red-50'
                  }`}
                >
                  <span>🏷 Deals Under ₹999</span>
                  <span className="text-red-500 font-bold text-[10px]">SALE</span>
                </button>
              </div>
            </div>

            {/* Price Range Filter */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-100 pb-2 mb-3">
                Price
              </h3>
              <div className="space-y-2 text-xs text-gray-700">
                {[
                  { id: 'all', label: 'All Prices' },
                  { id: 'under1000', label: 'Under ₹1,000 (Flash Deals)' },
                  { id: '1000to1500', label: '₹1,000 - ₹1,500' },
                  { id: '1500to2000', label: '₹1,500 - ₹2,000' },
                  { id: 'above2000', label: 'Above ₹2,000 (Vault Grails)' },
                ].map(opt => (
                  <label key={opt.id} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="priceFilter"
                      checked={priceRange === opt.id}
                      onChange={() => setPriceRange(opt.id)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className={priceRange === opt.id ? 'font-bold text-blue-600' : ''}>
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Customer Rating Filter */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-100 pb-2 mb-3">
                Customer Ratings
              </h3>
              <div className="space-y-2 text-xs text-gray-700">
                {[
                  { rating: 4.8, label: '4.8 ★ & above (Top Rated)' },
                  { rating: 4.5, label: '4.5 ★ & above' },
                  { rating: 4.0, label: '4.0 ★ & above' },
                  { rating: 0, label: 'All Ratings' },
                ].map((item, idx) => (
                  <label key={idx} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="ratingFilter"
                      checked={minRating === item.rating}
                      onChange={() => setMinRating(item.rating)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className={minRating === item.rating ? 'font-bold text-blue-600' : ''}>
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Fit Filter */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-100 pb-2 mb-3">
                Streetwear Fit
              </h3>
              <div className="space-y-2 text-xs text-gray-700">
                {['all', 'Oversized Fit', 'Boxy Cut', 'Relaxed Fit'].map((fit) => (
                  <label key={fit} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="fitFilter"
                      checked={selectedFit === fit}
                      onChange={() => setSelectedFit(fit)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className={selectedFit === fit ? 'font-bold text-blue-600' : ''}>
                      {fit === 'all' ? 'All Fits' : fit}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Direct Assurance Box */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 text-xs text-blue-900 space-y-2">
              <div className="flex items-center space-x-2 font-bold text-blue-950">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>100% Genuine Quality</span>
              </div>
              <p className="text-[11px] text-blue-800 leading-relaxed">
                Every drop is inspected at our atelier by <strong>Raj Solanki</strong> before dispatch. 100% combed cotton, zero shrinkage.
              </p>
            </div>

          </aside>

          {/* RIGHT COLUMN: PRODUCTS GRID */}
          <main className="lg:col-span-3">
            {filteredAndSortedProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-xs">
                <Tag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-gray-900">No matching streetwear items</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  Try clearing your filters or search keywords to view our complete heavyweight collection.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-sm hover:bg-blue-700 transition-all"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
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
