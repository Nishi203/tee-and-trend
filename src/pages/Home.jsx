import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { editorialCollections, initialCategories, customerReviews } from '../data/productsData';
import { 
  ArrowRight, 
  ArrowUpRight,
  Flame, 
  Clock, 
  ShieldCheck, 
  Star, 
  Zap, 
  Layers, 
  Sparkles,
  Maximize2,
  CheckCircle2,
  Cpu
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

  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  
  // Real-time drop countdown
  const [timeLeft, setTimeLeft] = useState({ days: 2, hours: 14, minutes: 28, seconds: 12 });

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

  const heroSlides = [
    {
      title: "CYBER DISTORTION",
      season: "DROP // 04.26",
      subtitle: "280 GSM Heavy French Terry with distorted puff graphics.",
      image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1800&q=85",
      product: products[0]
    },
    {
      title: "RAW CONCRETE MONOLITH",
      season: "VAULT ARCHIVE",
      subtitle: "Hand-dipped acid stone wash with structured boxy geometry.",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&q=85",
      product: products[1]
    },
    {
      title: "TOKYO AFTER HOURS",
      season: "NIGHT EDITION",
      subtitle: "High-density Shinjuku puff typography and midnight drop shoulders.",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85",
      product: products[2]
    }
  ];

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      showToast("VIP membership registered! Code VIBE15 unlocked.", "success");
      setNewsletterEmail('');
    }
  };

  const trendingProducts = products.filter(p => p.isTrending);
  const newDropProducts = products.filter(p => p.isNewDrop);
  const bestSellerProducts = products.filter(p => p.isBestSeller);
  const vaultProduct = products.find(p => p.isLimitedEdition) || products[1];

  return (
    <div className="space-y-24 sm:space-y-32 pb-24">
      
      {/* 1. MONUMENTAL EDITORIAL HERO */}
      <section className="relative min-h-[92vh] flex flex-col justify-between border-b border-white/10 overflow-hidden bg-black">
        
        {/* Background Fashion Visual */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroSlides[activeHeroSlide].image}
            alt="TEE AND TREND Runway"
            className="w-full h-full object-cover object-top filter brightness-[0.45] contrast-110 transition-all duration-1000 scale-100 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/70" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,_rgba(198,255,0,0.08),_transparent_60%)]" />
        </div>

        {/* Top Technical Header Strip */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-zinc-400">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#C6FF00] animate-ping"></span>
            <span className="text-[#C6FF00] font-black">{heroSlides[activeHeroSlide].season}</span>
            <span className="text-zinc-600">//</span>
            <span className="text-white">EDITION 04 OF 2026</span>
          </div>

          <div className="hidden sm:flex items-center space-x-4 text-[10px]">
            <span>LAT 19.0760° N, 72.8777° E</span>
            <span className="text-zinc-600">//</span>
            <span className="text-zinc-400">RAJ SOLANKI ATELIER</span>
          </div>
        </div>

        {/* Center Monumental Headline */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 my-auto py-12">
          
          <div className="max-w-4xl space-y-2">
            <div className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 text-[#C6FF00] font-mono text-[11px] font-bold tracking-widest uppercase mb-2">
              STREETWEAR ARCHITECTURE // 280+ GSM
            </div>

            <h1 className="font-bebas text-6xl sm:text-8xl md:text-9xl lg:text-[11rem] leading-[0.88] tracking-tight text-white uppercase select-none">
              WEAR YOUR <br />
              <span className="text-stroke-lime hover:text-[#C6FF00] transition-colors duration-500">
                VIBE.
              </span>
            </h1>

            <p className="font-mono text-xs sm:text-sm text-zinc-300 max-w-xl pt-4 tracking-wider leading-relaxed">
              Everyday essentials. Extraordinary style. Heavyweight combed French Terry garments engineered for the bold Indian youth culture.
            </p>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-4 pt-8">
            <button
              onClick={() => navigateTo('shop')}
              className="px-8 py-4 bg-[#C6FF00] hover:bg-white text-black font-mono font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center space-x-2 shadow-2xl shadow-[#C6FF00]/30"
            >
              <span>DISCOVER DROP 04</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigateTo('collections')}
              className="px-8 py-4 bg-white/5 hover:bg-white/15 text-white border border-white/20 hover:border-[#C6FF00] font-mono font-bold text-xs uppercase tracking-[0.2em] backdrop-blur-md transition-all flex items-center space-x-2"
            >
              <span>RUNWAY LOOKBOOK</span>
              <ArrowUpRight className="w-4 h-4 text-[#C6FF00]" />
            </button>
          </div>

        </div>

        {/* Bottom Slide Controller & Countdown Strip */}
        <div className="relative z-10 border-t border-white/10 bg-black/60 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
            
            {/* Slide Selector */}
            <div className="flex items-center space-x-6">
              {heroSlides.map((slide, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveHeroSlide(idx)}
                  className={`flex items-center space-x-2 transition-all ${
                    activeHeroSlide === idx ? 'text-[#C6FF00] font-black' : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  <span className="text-[10px]">0{idx + 1}</span>
                  <span className="uppercase text-[11px] tracking-wider hidden sm:inline">{slide.title}</span>
                </button>
              ))}
            </div>

            {/* Live Drop Clock */}
            <div className="flex items-center space-x-3 text-zinc-400">
              <Clock className="w-3.5 h-3.5 text-[#C6FF00]" />
              <span className="text-[11px] uppercase tracking-wider">NEXT VAULT DROP:</span>
              <span className="font-black text-white text-xs">
                {String(timeLeft.days).padStart(2, '0')}D : {String(timeLeft.hours).padStart(2, '0')}H : {String(timeLeft.minutes).padStart(2, '0')}M : {String(timeLeft.seconds).padStart(2, '0')}S
              </span>
            </div>

          </div>
        </div>

      </section>


      {/* 2. THE 280 GSM TEXTILE LAB (HIGH-TECH STREETWEAR ENGINEERING) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="border border-white/10 bg-[#111111] p-6 sm:p-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/10 pb-6 mb-8 gap-4">
            <div>
              <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-black">
                [ ATELIER FABRIC SPECIFICATION ]
              </span>
              <h2 className="font-bebas text-4xl sm:text-6xl text-white tracking-wider uppercase mt-1 leading-none">
                THE 280+ GSM BLUEPRINT
              </h2>
            </div>
            <div className="text-xs font-mono text-zinc-400 max-w-sm">
              We eliminated the flimsy 160 GSM standard of fast fashion. Built to hold its architectural drop-shoulder silhouette for years.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs font-mono">
            
            <div className="p-5 border border-white/10 bg-black/40 space-y-2">
              <span className="text-[#C6FF00] font-bold text-sm block">01 // YARN</span>
              <h4 className="font-display font-black text-base text-white uppercase">100% Super-Combed Compact</h4>
              <p className="text-zinc-400 leading-relaxed text-[11px]">
                Spun with long-staple Indian cotton yarns. Double-singed to remove surface fuzz, giving a pure matte luxury finish.
              </p>
            </div>

            <div className="p-5 border border-white/10 bg-black/40 space-y-2">
              <span className="text-[#C6FF00] font-bold text-sm block">02 // WEIGHT</span>
              <h4 className="font-display font-black text-base text-white uppercase">280 - 310 GSM French Terry</h4>
              <p className="text-zinc-400 leading-relaxed text-[11px]">
                Heavyweight knit with tight loopback underside for exceptional airflow in tropical climates without body clinging.
              </p>
            </div>

            <div className="p-5 border border-white/10 bg-black/40 space-y-2">
              <span className="text-[#C6FF00] font-bold text-sm block">03 // COLLAR</span>
              <h4 className="font-display font-black text-base text-white uppercase">Anti-Sag 1.25" Ribbing</h4>
              <p className="text-zinc-400 leading-relaxed text-[11px]">
                Reinforced with 4% Lycra elastane and twin-needle edge-stitching. Guaranteed zero bacon-neck roll after washing.
              </p>
            </div>

            <div className="p-5 border border-white/10 bg-black/40 space-y-2">
              <span className="text-[#C6FF00] font-bold text-sm block">04 // SILHOUETTE</span>
              <h4 className="font-display font-black text-base text-white uppercase">Drop-Shoulder Boxy Cut</h4>
              <p className="text-zinc-400 leading-relaxed text-[11px]">
                Engineered geometry by Raj Solanki. Elongated sleeves, structured drape, and relaxed torso width.
              </p>
            </div>

          </div>

        </div>

      </section>


      {/* 3. TRENDING STREET SILHOUETTES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-white/10 pb-4 mb-8 gap-2">
          <div>
            <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-black">
              [ 01 // ROTATION ]
            </span>
            <h2 className="font-bebas text-4xl sm:text-6xl text-white tracking-wider uppercase leading-none mt-1">
              TRENDING SILHOUETTES
            </h2>
          </div>
          <button
            onClick={() => navigateTo('shop')}
            className="text-xs font-mono font-bold uppercase tracking-widest text-[#C6FF00] hover:underline flex items-center space-x-1"
          >
            <span>VIEW COMPLETE CATALOG</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {trendingProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

      </section>


      {/* 4. ASYMMETRICAL RUNWAY CAPSULE SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Large Vertical Hero Card (7 Cols) */}
          <div 
            onClick={() => navigateTo('product-detail', vaultProduct)}
            className="lg:col-span-7 relative group cursor-pointer overflow-hidden border border-white/10 bg-[#111111] min-h-[500px] sm:min-h-[640px] flex flex-col justify-between p-6 sm:p-10"
          >
            <img
              src={vaultProduct.images[0]}
              alt={vaultProduct.name}
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-90 group-hover:brightness-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

            {/* Top Tag */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="px-3 py-1 bg-[#C6FF00] text-black font-mono font-black text-xs uppercase tracking-widest">
                NUMBERED VAULT PIECE
              </span>
              <span className="text-xs font-mono text-zinc-300 bg-black/60 px-2.5 py-1 backdrop-blur-md border border-white/15">
                BATCH #{vaultProduct.batchNumber || "04/500"}
              </span>
            </div>

            {/* Bottom Meta */}
            <div className="relative z-10 space-y-3">
              <div className="text-xs font-mono text-[#C6FF00] uppercase tracking-widest font-bold">
                {vaultProduct.gsm} // {vaultProduct.fit}
              </div>
              <h3 className="font-bebas text-4xl sm:text-6xl text-white tracking-wider leading-none uppercase">
                {vaultProduct.name}
              </h3>
              <p className="text-xs sm:text-sm font-mono text-zinc-300 max-w-lg line-clamp-2">
                {vaultProduct.description}
              </p>
              <div className="pt-2 flex items-center space-x-4">
                <span className="font-mono text-2xl font-black text-[#C6FF00]">
                  ₹{vaultProduct.price.toLocaleString('en-IN')}
                </span>
                <span className="px-4 py-2 bg-white text-black font-mono font-bold text-xs uppercase tracking-wider group-hover:bg-[#C6FF00] transition-colors">
                  SECURE GRAIL →
                </span>
              </div>
            </div>
          </div>

          {/* Right Stack (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            <div className="border border-white/10 bg-[#121212] p-6 space-y-4">
              <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-bold">
                [ CAPSULE STORY ]
              </span>
              <h3 className="font-bebas text-3xl sm:text-4xl text-white tracking-wider uppercase leading-none">
                THE SHINJUKU NOIR SERIES
              </h3>
              <p className="text-xs font-mono text-zinc-400 leading-relaxed">
                Shot on 35mm film across the wet asphalt streets of Tokyo after 2:00 AM. Distorted rubberized typography, high-voltage electric lime tags, and raw overlocking seams.
              </p>
              <div className="pt-2 text-xs font-mono text-zinc-500">
                CURATED BY FOUNDER <strong className="text-white">RAJ SOLANKI</strong>
              </div>
            </div>

            {/* Lookbook Product Preview */}
            <div className="grid grid-cols-2 gap-4">
              {products.slice(2, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>

          </div>

        </div>

      </section>


      {/* 5. SHOP BY SILHOUETTE CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="border-b border-white/10 pb-4 mb-8">
          <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-black">
            [ 02 // ARCHIVE ]
          </span>
          <h2 className="font-bebas text-4xl sm:text-6xl text-white tracking-wider uppercase leading-none mt-1">
            EXPLORE BY SILHOUETTE
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {initialCategories.filter(c => c.id !== 'all').map((cat) => (
            <div
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                navigateTo('shop');
              }}
              className="group relative h-80 overflow-hidden cursor-pointer border border-white/10 bg-[#111111]"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-[0.6] group-hover:brightness-[0.8]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

              <div className="absolute inset-0 p-6 flex flex-col justify-between">
                <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-bold">
                  {cat.count} AVAILABLE SILHOUETTES
                </span>

                <div>
                  <h3 className="font-bebas text-3xl sm:text-4xl text-white tracking-wider uppercase group-hover:text-[#C6FF00] transition-colors leading-none">
                    {cat.name}
                  </h3>
                  <div className="flex items-center space-x-1.5 text-xs font-mono text-zinc-300 mt-2">
                    <span>EXPLORE CATEGORY</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C6FF00] group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </section>


      {/* 6. BEST SELLERS LINEUP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-white/10 pb-4 mb-8 gap-2">
          <div>
            <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-black">
              [ 03 // COMMUNITY GRAILS ]
            </span>
            <h2 className="font-bebas text-4xl sm:text-6xl text-white tracking-wider uppercase leading-none mt-1">
              BEST SELLERS
            </h2>
          </div>
          <button
            onClick={() => navigateTo('shop')}
            className="text-xs font-mono font-bold uppercase tracking-widest text-[#C6FF00] hover:underline flex items-center space-x-1"
          >
            <span>VIEW ALL ({bestSellerProducts.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {bestSellerProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

      </section>


      {/* 7. AUTHENTIC STREET REVIEWS (BRUTALIST TYPOGRAPHIC VOICES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="border-b border-white/10 pb-4 mb-8">
          <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-black">
            [ 04 // VERIFIED TESTIMONIALS ]
          </span>
          <h2 className="font-bebas text-4xl sm:text-6xl text-white tracking-wider uppercase leading-none mt-1">
            VOICES FROM THE STREET
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {customerReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-6 border border-white/10 bg-[#111111] flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="flex items-center space-x-1 text-[#C6FF00]">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#C6FF00]" />
                  ))}
                </div>
                <h4 className="font-bebas text-xl text-white tracking-wide uppercase leading-tight">
                  "{rev.title}"
                </h4>
                <p className="text-xs font-mono text-zinc-400 leading-relaxed">
                  {rev.review}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 text-xs font-mono">
                <div className="font-bold text-white">{rev.author}</div>
                <div className="text-zinc-500 text-[11px]">{rev.city}</div>
                <div className="text-[10px] text-[#C6FF00] mt-1">● Verified Streetwear Buyer</div>
              </div>
            </div>
          ))}
        </div>

      </section>


      {/* 8. UNDERGROUND CLUB NEWSLETTER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="border border-white/10 bg-[#111111] p-8 sm:p-14 text-center">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="text-[10px] font-mono text-[#C6FF00] uppercase tracking-widest font-black">
              [ VIP SECRET ACCESS ]
            </span>
            <h2 className="font-bebas text-5xl sm:text-7xl text-white tracking-tight uppercase leading-none">
              JOIN THE UNDERGROUND
            </h2>
            <p className="text-xs sm:text-sm font-mono text-zinc-400 max-w-lg mx-auto">
              Members get secret early drop access codes + instant 15% discount code applied at checkout.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 pt-4 max-w-md mx-auto">
              <input
                type="email"
                required
                placeholder="ENTER EMAIL ADDRESS..."
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-black border border-white/20 px-4 py-3.5 text-xs font-mono rounded-none text-white focus:outline-none focus:border-[#C6FF00] placeholder-zinc-600"
              />
              <button
                type="submit"
                className="px-6 py-3.5 bg-[#C6FF00] hover:bg-white text-black font-mono font-black text-xs uppercase tracking-widest transition-colors flex-shrink-0"
              >
                UNLOCK ACCESS
              </button>
            </form>

            <div className="text-[10px] font-mono text-zinc-600 pt-2">
              CURATED BY RAJ SOLANKI • ZERO SPAM GUARANTEED
            </div>
          </div>
        </div>

      </section>

    </div>
  );
};
