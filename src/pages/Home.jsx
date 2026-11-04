import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { editorialCollections, initialCategories, customerReviews } from '../data/productsData';
import { 
  ArrowRight, 
  Flame, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  Star, 
  Zap, 
  Layers, 
  Send,
  CheckCircle,
  TrendingUp,
  Award
} from 'lucide-react';

export const Home = () => {
  const { 
    theme, 
    products, 
    navigateTo, 
    setSelectedCategory, 
    t, 
    showToast 
  } = useStore();

  const [newsletterEmail, setNewsletterEmail] = useState('');
  
  // Real-time countdown for next drop
  const [timeLeft, setTimeLeft] = useState({ days: 2, hours: 14, minutes: 38, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      showToast("VIP membership activated! Code VIBE15 unlocked.", "success");
      setNewsletterEmail('');
    }
  };

  const trendingProducts = products.filter(p => p.isTrending);
  const newDropProducts = products.filter(p => p.isNewDrop);
  const bestSellerProducts = products.filter(p => p.isBestSeller);
  const limitedEditionProduct = products.find(p => p.isLimitedEdition) || products[1];

  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. HERO SECTION - EDITORIAL STREETWEAR */}
      <section className="relative min-h-[85vh] sm:min-h-[90vh] flex items-center justify-center overflow-hidden border-b border-zinc-800">
        
        {/* Editorial Fashion Photography Background with Gradient Overlays */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=2000&q=85"
            alt="TEE AND TREND Streetwear Models"
            className="w-full h-full object-cover object-center filter brightness-[0.4] contrast-110 scale-105 transform hover:scale-100 transition-transform duration-1000 ease-out"
          />
          {/* Streetwear gritty gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/40 to-black/80" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-transparent via-[#090909]/30 to-[#090909]" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center">
          
          {/* Limited Drop Badge */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-black/70 border border-[#C6FF00]/60 backdrop-blur-md mb-6 animate-pulse-subtle">
            <span className="w-2 h-2 rounded-full bg-[#C6FF00] animate-ping"></span>
            <span className="font-mono text-[11px] sm:text-xs font-bold tracking-widest text-[#C6FF00] uppercase">
              {t('limitedDropBadge')}
            </span>
            <span className="text-zinc-500">•</span>
            <span className="font-mono text-[11px] text-zinc-300">280 GSM ATELIER</span>
          </div>

          {/* Huge Editorial Headline */}
          <h1 className="font-display font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tighter text-white uppercase leading-[0.9] max-w-5xl mb-6">
            WEAR YOUR <span className="text-[#C6FF00] text-lime-glow underline decoration-[#C6FF00]/40 decoration-wavy">VIBE.</span>
          </h1>

          {/* Editorial Subtitle */}
          <p className="font-sans text-base sm:text-xl md:text-2xl text-zinc-300 max-w-2xl font-light leading-relaxed mb-10">
            {t('heroSubtitle')}
          </p>

          {/* Call to Actions */}
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5 w-full sm:w-auto">
            <button
              onClick={() => navigateTo('shop')}
              className="w-full sm:w-auto px-8 py-4 rounded bg-[#C6FF00] hover:bg-[#b0e800] text-black font-extrabold text-sm uppercase tracking-widest flex items-center justify-center space-x-3 transition-all transform hover:-translate-y-1 shadow-2xl shadow-[#C6FF00]/30"
            >
              <span>{t('shopCollectionCTA')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigateTo('new-arrivals')}
              className="w-full sm:w-auto px-8 py-4 rounded bg-[#151515]/80 hover:bg-[#1D1D1D] text-white border border-zinc-700 hover:border-[#C6FF00] backdrop-blur-md font-bold text-sm uppercase tracking-widest flex items-center justify-center space-x-2 transition-all transform hover:-translate-y-1"
            >
              <Flame className="w-4 h-4 text-[#C6FF00]" />
              <span>{t('exploreNewArrivalsCTA')}</span>
            </button>
          </div>

          {/* Streetwear Specifications Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 mt-16 pt-8 border-t border-white/10 w-full max-w-4xl text-left">
            <div>
              <div className="font-mono text-xl sm:text-2xl font-black text-[#C6FF00]">280+ GSM</div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">Heavy French Terry</div>
            </div>
            <div>
              <div className="font-mono text-xl sm:text-2xl font-black text-white">0% SHRINK</div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">Pre-shrunk Compact Yarn</div>
            </div>
            <div>
              <div className="font-mono text-xl sm:text-2xl font-black text-[#C6FF00]">DROP SHOULDER</div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">Engineered Boxy Cut</div>
            </div>
            <div>
              <div className="font-mono text-xl sm:text-2xl font-black text-white">RAJ SOLANKI</div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">Original Streetwear Label</div>
            </div>
          </div>

        </div>
      </section>


      {/* 2. DROP COUNTDOWN BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl p-6 sm:p-10 overflow-hidden bg-gradient-to-r from-[#151515] via-[#1D1D1D] to-[#121212] border border-[#2B2B2B]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-2 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
                <Clock className="w-4 h-4" />
                <span>UPCOMING DROP 05 // CYBER ARCHIVE</span>
              </div>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-white uppercase tracking-tight">
                NEXT LIMITED DROP DROPPING IN
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 font-mono">
                Only 250 units worldwide. VIP members receive 24-hour secret unlock code.
              </p>
            </div>

            {/* Countdown Digits */}
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="p-3 sm:p-4 rounded-lg bg-black/60 border border-zinc-700 text-center min-w-[70px]">
                <span className="font-mono font-black text-2xl sm:text-3xl text-[#C6FF00]">
                  {String(timeLeft.days).padStart(2, '0')}
                </span>
                <span className="block text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Days</span>
              </div>
              <span className="font-mono font-bold text-xl text-zinc-600">:</span>
              <div className="p-3 sm:p-4 rounded-lg bg-black/60 border border-zinc-700 text-center min-w-[70px]">
                <span className="font-mono font-black text-2xl sm:text-3xl text-white">
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span className="block text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Hours</span>
              </div>
              <span className="font-mono font-bold text-xl text-zinc-600">:</span>
              <div className="p-3 sm:p-4 rounded-lg bg-black/60 border border-zinc-700 text-center min-w-[70px]">
                <span className="font-mono font-black text-2xl sm:text-3xl text-[#C6FF00]">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span className="block text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Mins</span>
              </div>
              <span className="font-mono font-bold text-xl text-zinc-600">:</span>
              <div className="p-3 sm:p-4 rounded-lg bg-black/60 border border-zinc-700 text-center min-w-[70px]">
                <span className="font-mono font-black text-2xl sm:text-3xl text-white">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
                <span className="block text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Secs</span>
              </div>
            </div>

            <button
              onClick={() => navigateTo('new-arrivals')}
              className="px-6 py-3 rounded bg-white hover:bg-[#C6FF00] hover:text-black text-black font-extrabold text-xs uppercase font-mono tracking-wider transition-colors shadow-lg"
            >
              Notify Me On Drop
            </button>
          </div>
        </div>
      </section>


      {/* 3. TRENDING NOW SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-black text-[#C6FF00] uppercase tracking-widest mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>CURRENT STREET ROTATION</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white">
              {t('trendingNowTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-mono">
              {t('trendingNowSubtitle')}
            </p>
          </div>
          <button
            onClick={() => navigateTo('shop')}
            className="mt-4 md:mt-0 text-xs font-mono font-bold uppercase tracking-wider text-[#C6FF00] hover:underline flex items-center space-x-1"
          >
            <span>View All Trending ({trendingProducts.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>


      {/* 4. SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
            FIND YOUR SILHOUETTE
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white mt-1">
            {t('shopByCategoryTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-mono">
            Engineered weights, tailored cuts, and graphic treatments for every vibe.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {initialCategories.filter(c => c.id !== 'all').map((cat) => (
            <div
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                navigateTo('shop');
              }}
              className="group relative h-80 rounded-xl overflow-hidden cursor-pointer border border-[#272727] hover:border-[#C6FF00] transition-all duration-500 shadow-xl"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110 filter brightness-[0.55] group-hover:brightness-[0.7]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

              <div className="absolute inset-0 p-6 flex flex-col justify-between">
                <span className="inline-block px-2.5 py-1 text-[10px] font-mono font-black uppercase tracking-wider bg-black/80 text-[#C6FF00] border border-[#C6FF00]/40 rounded self-start">
                  {cat.count} GRAILS
                </span>

                <div>
                  <h3 className="font-display font-black text-2xl text-white uppercase tracking-tight group-hover:text-[#C6FF00] transition-colors">
                    {cat.name}
                  </h3>
                  <div className="flex items-center space-x-2 text-xs font-mono text-zinc-300 mt-2">
                    <span>Explore Silhouette</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform text-[#C6FF00]" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* 5. LIMITED EDITION VAULT SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden bg-[#151515] border-2 border-[#C6FF00]/60 p-6 sm:p-10 lg:p-12 box-lime-border">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            
            {/* Visual preview */}
            <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-black border border-white/10 group">
              <img
                src={limitedEditionProduct.images[0]}
                alt={limitedEditionProduct.name}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 text-xs font-mono font-black uppercase tracking-wider bg-[#C6FF00] text-black rounded shadow-lg">
                  NUMBERED VAULT DROP
                </span>
              </div>
              <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded border border-white/20 text-xs font-mono text-zinc-300">
                BATCH #{limitedEditionProduct.batchNumber || "04/500"}
              </div>
            </div>

            {/* Editorial Copy & Buy */}
            <div className="space-y-6">
              <div>
                <span className="text-xs font-mono font-black text-[#C6FF00] uppercase tracking-widest">
                  ATELIER LIMITED RUN
                </span>
                <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white mt-2 leading-none">
                  {limitedEditionProduct.name}
                </h2>
                <div className="flex items-center space-x-3 mt-4">
                  <span className="text-3xl font-black text-[#C6FF00] font-mono">
                    ₹{limitedEditionProduct.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm font-mono text-zinc-500 line-through">
                    ₹{limitedEditionProduct.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="px-2 py-0.5 text-xs font-mono bg-red-600 text-white rounded">
                    {limitedEditionProduct.discount}
                  </span>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                {limitedEditionProduct.description}
              </p>

              <div className="grid grid-cols-2 gap-4 text-xs font-mono p-4 rounded-lg bg-[#1D1D1D] border border-zinc-800">
                <div>
                  <span className="text-zinc-500 block">WEIGHT SPEC</span>
                  <strong className="text-white text-sm">{limitedEditionProduct.gsm}</strong>
                </div>
                <div>
                  <span className="text-zinc-500 block">STOCK STATUS</span>
                  <strong className="text-[#C6FF00] text-sm">Only {limitedEditionProduct.stock || 8} Units Left</strong>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                <button
                  onClick={() => navigateTo('product-detail', limitedEditionProduct)}
                  className="px-8 py-4 rounded bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all shadow-xl shadow-[#C6FF00]/30"
                >
                  <Zap className="w-4 h-4 fill-black/20" />
                  <span>Secure Vault Edition</span>
                </button>
                <button
                  onClick={() => navigateTo('collections')}
                  className="px-6 py-4 rounded bg-[#1D1D1D] hover:bg-[#252525] text-white border border-zinc-700 text-xs font-mono uppercase tracking-wider transition-colors"
                >
                  View Lookbook
                </button>
              </div>

            </div>

          </div>
        </div>
      </section>


      {/* 6. BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-black text-[#C6FF00] uppercase tracking-widest mb-1">
              <Star className="w-4 h-4 fill-[#C6FF00]" />
              <span>COMMUNITY FAVORITES</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white">
              {t('bestSellersTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-mono">
              {t('bestSellersSubtitle')}
            </p>
          </div>
          <button
            onClick={() => navigateTo('shop')}
            className="mt-4 md:mt-0 text-xs font-mono font-bold uppercase tracking-wider text-[#C6FF00] hover:underline flex items-center space-x-1"
          >
            <span>Browse All Best Sellers ({bestSellerProducts.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellerProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>


      {/* 7. FEATURED EDITORIAL LOOKBOOK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
            EDITORIAL RUNWAY
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white mt-1">
            {t('featuredCollectionTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-mono">
            Captured on the streets of Mumbai, Delhi, and Shinjuku.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {editorialCollections.map((col) => (
            <div
              key={col.id}
              onClick={() => navigateTo('collections')}
              className="group relative h-96 rounded-xl overflow-hidden cursor-pointer border border-zinc-800 hover:border-[#C6FF00] transition-all"
            >
              <img
                src={col.image}
                alt={col.title}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-[0.6] group-hover:brightness-[0.75]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

              <div className="absolute inset-0 p-6 flex flex-col justify-between">
                <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-bold">
                  {col.season}
                </span>

                <div>
                  <h3 className="font-display font-black text-2xl text-white uppercase tracking-tight leading-tight group-hover:text-[#C6FF00] transition-colors">
                    {col.title}
                  </h3>
                  <p className="text-xs text-zinc-300 font-mono mt-2 line-clamp-2">
                    {col.tagline}
                  </p>
                  <div className="flex items-center space-x-2 text-xs font-mono font-bold text-white mt-4">
                    <span>DISCOVER DROP</span>
                    <ArrowRight className="w-4 h-4 text-[#C6FF00] group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* 8. CUSTOMER REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
            AUTHENTIC STREET COMMUNITY
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white mt-1">
            {t('customerReviewsTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-mono">
            {t('customerReviewsSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {customerReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-6 rounded-xl bg-[#151515] border border-zinc-800 flex flex-col justify-between hover:border-zinc-700 transition-colors"
            >
              <div>
                <div className="flex items-center space-x-1 text-[#C6FF00] mb-3">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#C6FF00]" />
                  ))}
                </div>
                <h4 className="font-display font-bold text-sm text-white mb-2 leading-snug">
                  "{rev.title}"
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed font-sans mb-4">
                  {rev.review}
                </p>
              </div>

              <div className="pt-4 border-t border-zinc-800/80 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{rev.author}</span>
                  <span className="text-zinc-500 text-[10px]">{rev.date}</span>
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">{rev.city}</div>
                <div className="flex items-center space-x-1 text-[10px] text-emerald-400 mt-1">
                  <CheckCircle className="w-3 h-3" />
                  <span>Verified Street Buyer</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* 9. NEWSLETTER / UNDERGROUND CLUB */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#121212] via-[#1D1D1D] to-[#0A0A0A] border border-[#2B2B2B] p-8 sm:p-14 text-center">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#C6FF00]/10 border border-[#C6FF00]/30 text-[#C6FF00] font-mono text-xs font-bold uppercase tracking-widest">
              SECRET ACCESS CODES
            </span>
            <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white leading-none">
              {t('newsletterTitle')}
            </h2>
            <p className="text-sm text-zinc-400 font-mono">
              {t('newsletterSubtitle')}
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 pt-4 max-w-md mx-auto">
              <input
                type="email"
                required
                placeholder={t('emailPlaceholder')}
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-black/60 border border-zinc-700 px-4 py-3.5 text-xs font-mono rounded text-white focus:outline-none focus:border-[#C6FF00] placeholder-zinc-500"
              />
              <button
                type="submit"
                className="px-6 py-3.5 bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase font-mono tracking-wider rounded transition-colors shadow-lg shadow-[#C6FF00]/20"
              >
                {t('subscribeCTA')}
              </button>
            </form>

            <p className="text-[10px] font-mono text-zinc-500 pt-2">
              By joining, you agree to receive limited drop alerts from TEE AND TREND by Raj Solanki. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};
