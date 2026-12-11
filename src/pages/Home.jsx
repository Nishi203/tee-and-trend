import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { 
  ArrowRight, 
  ShieldCheck, 
  Star, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Truck, 
  RotateCcw, 
  CreditCard, 
  Layers, 
  CheckCircle2, 
  Flame,
  Zap,
  SlidersHorizontal,
  Compass,
  Award
} from 'lucide-react';

export const Home = () => {
  const { 
    products, 
    navigateTo, 
    setSelectedCategory, 
    showToast,
    customerUser,
    requireCustomerGoogleAuth,
    setIsCheckoutOpen,
    addToCart
  } = useStore();

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedHomeTab, setSelectedHomeTab] = useState('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // 4 Flagship Hero Pieces with Authentic Editorial Imagery & Copy
  const heroSlides = [
    {
      badge: "DROP 01 // OVERSIZED GRAPHIC",
      title: "FORMULA 1 GRAND PRIX RACING TEE",
      subtitle: "240 GSM BIO-WASHED COMBED COTTON",
      price: "₹950",
      originalPrice: "₹1,999",
      category: "Oversized Tees",
      description: "Drop shoulder architectural boxy cut with high-density screen print and reinforced non-sagging ribbed collar. Pre-shrunk bio-wash fabric that keeps its shape wash after wash.",
      image: "/images/tee-f1-beige.jpeg",
      secondaryImage: "/images/tee-tribal-blue.jpeg",
      fitBadge: "Boxy Drop-Shoulder",
      gsmBadge: "240 GSM",
      cta: "Shop Graphic Tees"
    },
    {
      badge: "WINTER FLEECE ATELIER",
      title: "VENOM SPIDER HEAVYWEIGHT HOODIE",
      subtitle: "340+ GSM THERMAL BRUSHED FLEECE",
      price: "₹1,499",
      originalPrice: "₹2,999",
      category: "Hoodies",
      description: "Ultra-heavyweight 340+ GSM brushed interior fleece with spider web back print, double-lined kangaroo hood, and heavy thermal wrist ribbing for winter streetwear presence.",
      image: "/images/hoodie-spider-white.jpeg",
      secondaryImage: "/images/hoodie-black-front.jpeg",
      fitBadge: "Heavyweight Boxy",
      gsmBadge: "340+ GSM",
      cta: "Shop Hoodies"
    },
    {
      badge: "CREST INSIGNIA SERIES",
      title: "STALLION EMBROIDERED PIQUE POLO",
      subtitle: "260 GSM STRUCTURED PIQUE KNIT",
      price: "₹899",
      originalPrice: "₹1,899",
      category: "Polo T-Shirts",
      description: "Elevated streetwear polo crafted from 260 GSM heavy pique cotton. Features high-density embroidered stallion chest insignia and structured contrast knit collar.",
      image: "/images/polo-horse-navy.jpeg",
      secondaryImage: "/images/polo-solid-green.jpeg",
      fitBadge: "Structured Tailored",
      gsmBadge: "260 GSM",
      cta: "Shop Polos"
    },
    {
      badge: "FRENCH TERRY CREWNECK",
      title: "SIGNATURE STALLION SWEATSHIRT",
      subtitle: "320 GSM LUXURY FRENCH TERRY",
      price: "₹1,299",
      originalPrice: "₹2,499",
      category: "Sweatshirts",
      description: "Custom French terry pullover with dropped shoulder seam, high-density embroidered insignia, and 2x2 heavy ribbed cuffs. The essential Indian autumn-winter layer.",
      image: "/images/sweatshirt-horse-black.jpeg",
      secondaryImage: "/images/sweatshirt-horse-beige.jpeg",
      fitBadge: "Oversized Pullover",
      gsmBadge: "320 GSM",
      cta: "Shop Sweatshirts"
    }
  ];

  // Auto-advance banner every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      showToast('Exclusive 15% VIP coupon code VIBE15 unlocked!', 'success');
      setNewsletterEmail('');
    }
  };

  // 4 Core Silhouette Categories from summary.pdf
  const silhouetteCategories = [
    {
      name: "Oversized Tees",
      cat: "Oversized Tees",
      gsm: "240 GSM",
      fit: "Drop-Shoulder Boxy",
      desc: "Bio-washed 100% compact cotton with high-density graphics",
      price: "From ₹950",
      image: "/images/tee-f1-beige.jpeg"
    },
    {
      name: "Heavy Hoodies",
      cat: "Hoodies",
      gsm: "340+ GSM",
      fit: "Thermal Fleece Boxy",
      desc: "Lined kangaroo pocket hoodies with grunge & minimal graphics",
      price: "From ₹1,499",
      image: "/images/hoodie-spider-white.jpeg"
    },
    {
      name: "Polo T-Shirts",
      cat: "Polo T-Shirts",
      gsm: "260 GSM",
      fit: "Structured Pique",
      desc: "Heavyweight pique knit with high-density stallion embroidery",
      price: "From ₹899",
      image: "/images/polo-horse-navy.jpeg"
    },
    {
      name: "Sweatshirts",
      cat: "Sweatshirts",
      gsm: "320 GSM",
      fit: "French Terry Crew",
      desc: "Architectural crewnecks with ribbed collar, hem, and cuffs",
      price: "From ₹1,299",
      image: "/images/sweatshirt-horse-black.jpeg"
    }
  ];

  // Filter products for the homepage interactive tab
  const displayedProducts = useMemo(() => {
    if (selectedHomeTab === 'all') {
      return products.slice(0, 8);
    }
    return products.filter(p => p.category === selectedHomeTab).slice(0, 8);
  }, [products, selectedHomeTab]);

  const activeHero = heroSlides[activeSlide];

  return (
    <div className="bg-white text-zinc-900 selection:bg-zinc-900 selection:text-white pb-20">
      
      {/* =========================================================================
          1. EDITORIAL HERO SHOWCASE (BALANCED TWO-COLUMN / FULL-WIDTH LUXURY)
          ========================================================================= */}
      <section className="border-b border-zinc-200/80 bg-zinc-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* LEFT COLUMN: BRAND MANIFESTO & ACTION */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              
              {/* Brand Status Pill */}
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white border border-zinc-200 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase text-zinc-800">
                  TEE &amp; TREND // ATELIER RAJ SOLANKI • AHMEDABAD
                </span>
              </div>

              {/* High-Impact Headline */}
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-zinc-950 font-display leading-[0.95]">
                  WEAR YOUR <span className="text-zinc-900 underline decoration-emerald-500 decoration-wavy decoration-2 underline-offset-8">VIBE.</span>
                </h1>
                <p className="text-sm sm:text-base font-mono font-bold tracking-wider text-emerald-600 uppercase">
                  ORIGINAL 240+ GSM HEAVYWEIGHT STREETWEAR
                </p>
              </div>

              {/* Brand Narrative */}
              <p className="text-zinc-600 text-sm sm:text-base leading-relaxed max-w-xl font-sans">
                Engineered in Ahmedabad by Raj Solanki. We reject paper-thin fast fashion. Every garment is constructed from 100% bio-washed compact combed cotton with custom boxy drop-shoulder cuts that hold their architectural shape.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    navigateTo('shop');
                  }}
                  className="py-3.5 px-7 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-md flex items-center space-x-2.5 group"
                >
                  <span>Shop Signature Drops</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => navigateTo('collections')}
                  className="py-3.5 px-6 rounded-xl bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-300 hover:border-zinc-400 font-bold text-xs sm:text-sm uppercase tracking-wider transition-all"
                >
                  View Lookbook
                </button>
              </div>

              {/* Mini Garment Specs Strip */}
              <div className="pt-4 border-t border-zinc-200/80 grid grid-cols-3 gap-3 max-w-lg text-[11px] font-mono text-zinc-600">
                <div className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span>240–380 GSM Cotton</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span>Non-Sag Ribbed Neck</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span>Pre-Shrunk Bio-Wash</span>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: INTERACTIVE EDITORIAL SHOWCASE CARD */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-zinc-300/80 bg-zinc-950 text-white shadow-2xl transition-all">
                
                {/* Photo Container */}
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-900">
                  <img
                    src={activeHero.image}
                    alt={activeHero.title}
                    className="w-full h-full object-cover object-center filter brightness-[0.9] hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  
                  {/* Subtle Gradient Shade */}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent"></div>

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
                    <span className="px-3 py-1 rounded-full bg-zinc-900/90 text-emerald-400 font-mono text-[10px] font-bold tracking-widest uppercase border border-zinc-700 backdrop-blur-md">
                      {activeHero.badge}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/95 text-zinc-950 font-mono text-xs font-black shadow-md">
                      {activeHero.price}
                    </span>
                  </div>

                  {/* Bottom Content Overlay */}
                  <div className="absolute bottom-4 left-4 right-4 z-10 space-y-2">
                    <div className="flex items-center space-x-2 text-[10px] font-mono text-zinc-300">
                      <span className="bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700">{activeHero.gsmBadge}</span>
                      <span className="bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700">{activeHero.fitBadge}</span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white font-display line-clamp-1">
                      {activeHero.title}
                    </h3>
                    <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                      {activeHero.description}
                    </p>

                    <div className="pt-2 flex items-center justify-between">
                      <button
                        onClick={() => {
                          setSelectedCategory(activeHero.category);
                          navigateTo('shop');
                        }}
                        className="py-2 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center space-x-1.5 shadow-sm"
                      >
                        <span>{activeHero.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {/* Navigation Dots & Arrows */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setActiveSlide(prev => (prev - 1 + heroSlides.length) % heroSlides.length)}
                          className="w-8 h-8 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-white flex items-center justify-center transition-colors"
                          aria-label="Previous Hero Piece"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setActiveSlide(prev => (prev + 1) % heroSlides.length)}
                          className="w-8 h-8 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-white flex items-center justify-center transition-colors"
                          aria-label="Next Hero Piece"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Thumbnail Selectors Strip */}
                <div className="grid grid-cols-4 border-t border-zinc-800/90 bg-zinc-950 p-2 gap-2">
                  {heroSlides.map((slide, sIdx) => {
                    const isActive = sIdx === activeSlide;
                    return (
                      <button
                        key={sIdx}
                        onClick={() => setActiveSlide(sIdx)}
                        className={`p-1.5 rounded-xl text-left transition-all border ${
                          isActive 
                            ? 'bg-zinc-900 border-emerald-500 text-white' 
                            : 'bg-transparent border-transparent hover:bg-zinc-900/50 text-zinc-400'
                        }`}
                      >
                        <div className="text-[9px] font-mono font-bold uppercase truncate">{slide.category}</div>
                        <div className="text-[10px] font-black text-emerald-400 font-mono">{slide.price}</div>
                      </button>
                    );
                  })}
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          2. THE 4 CORE SILHOUETTES (BROWSE BY SILHOUETTE — summary.pdf)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-zinc-200 gap-3">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-600 mb-1">
              ENGINEERED SILHOUETTES
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight text-zinc-950 font-display">
              BROWSE BY SILHOUETTE
            </h2>
          </div>
          <button
            onClick={() => {
              setSelectedCategory('all');
              navigateTo('shop');
            }}
            className="text-xs font-bold uppercase tracking-wider text-zinc-700 hover:text-black flex items-center space-x-1.5 group"
          >
            <span>View All 24 Pieces</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {silhouetteCategories.map((item, idx) => (
            <div
              key={idx}
              onClick={() => {
                setSelectedCategory(item.cat);
                navigateTo('shop');
              }}
              className="group cursor-pointer rounded-2xl border border-zinc-200 overflow-hidden bg-white hover:border-zinc-400 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              {/* Image Preview Container */}
              <div className="relative aspect-[3/4] overflow-hidden bg-zinc-100">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                
                {/* GSM Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className="px-2.5 py-1 rounded-md bg-zinc-950 text-white font-mono font-bold text-[10px] tracking-wider shadow-sm border border-zinc-800">
                    {item.gsm}
                  </span>
                </div>

                {/* Starting Price Pill */}
                <div className="absolute bottom-3 right-3 z-10">
                  <span className="px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-md text-zinc-950 font-mono font-black text-xs shadow-sm">
                    {item.price}
                  </span>
                </div>
              </div>

              {/* Card Meta Content */}
              <div className="p-4 space-y-1 bg-white border-t border-zinc-100">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-zinc-950 group-hover:text-emerald-600 transition-colors">
                    {item.name}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-1 transition-all" />
                </div>
                <div className="text-[11px] font-mono text-zinc-500 font-semibold">{item.fit}</div>
                <p className="text-xs text-zinc-500 line-clamp-1 pt-0.5">
                  {item.desc}
                </p>
              </div>

            </div>
          ))}
        </div>

      </section>

      {/* =========================================================================
          3. UNIFIED ARCHITECTURAL STANDARDS STRIP (4 TRUST PILLARS)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0 font-mono font-bold text-xs shadow-sm">
                240+
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-950">Heavy Combed Cotton</h4>
                <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
                  Bio-washed 240 to 380 GSM fabric with dense weight that hangs naturally.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 text-emerald-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-950">Drop Shoulder Fit</h4>
                <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
                  Engineered boxy streetwear drape with zero-sag double-stitched ribbing.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 text-amber-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-950">Instant UPI &amp; Razorpay</h4>
                <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
                  Pay directly via GPay, PhonePe, Paytm or Cards with live receipt confirmation.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 text-cyan-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-950">Ahmedabad Atelier Dispatch</h4>
                <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
                  Shipped within 24 hours directly from our atelier. Free on orders above ₹999.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          4. SIGNATURE STREET DROPS (INTERACTIVE REAL-TIME IN-PLACE CATALOG)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        
        {/* Header & Interactive Category Pill Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-zinc-200 gap-4">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-600 mb-1">
              ORIGINAL CATALOG // ATELIER DROP 01
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight text-zinc-950 font-display">
              SIGNATURE STREETWEAR DROPS
            </h2>
          </div>

          {/* Real-time Category Switcher */}
          <div className="flex items-center overflow-x-auto scrollbar-none gap-1.5 py-1">
            {[
              { id: 'all', label: 'All Drops' },
              { id: 'Oversized Tees', label: 'Oversized Tees' },
              { id: 'Hoodies', label: 'Hoodies' },
              { id: 'Polo T-Shirts', label: 'Polos' },
              { id: 'Sweatshirts', label: 'Sweatshirts' }
            ].map((tab) => {
              const isActive = selectedHomeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedHomeTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-zinc-950 text-white shadow-sm'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Cards Responsive Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {displayedProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>

        {/* View All Button */}
        <div className="pt-10 text-center">
          <button
            onClick={() => {
              setSelectedCategory(selectedHomeTab === 'all' ? 'all' : selectedHomeTab);
              navigateTo('shop');
            }}
            className="py-3.5 px-8 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs uppercase tracking-widest transition-all shadow-md inline-flex items-center space-x-2 group"
          >
            <span>Explore Complete 24-Piece Atelier Collection</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </section>

      {/* =========================================================================
          5. THE ATELIER BENCHMARK & FOUNDER VISION (RAJ SOLANKI)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-3xl border border-zinc-800 bg-zinc-950 text-white p-8 sm:p-12 lg:p-14 shadow-2xl relative overflow-hidden">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            
            {/* Left Column: Founder Manifesto */}
            <div className="lg:col-span-7 space-y-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
                ATELIER PHILOSOPHY // RAJ SOLANKI
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight font-display leading-tight">
                WE BUILD GARMENTS THAT OUTLAST FAST FASHION.
              </h2>
              <blockquote className="text-zinc-300 text-sm sm:text-base italic leading-relaxed border-l-2 border-emerald-500 pl-4 py-1">
                &ldquo;Indian streetwear has suffered too long from paper-thin 160 GSM fabrics and cheap prints that peel after two washes. At TEE AND TREND, our mission is simple: provide dense 240+ GSM bio-washed cotton, architectural boxy fits, and honest pricing. Wear your vibe with pride.&rdquo;
              </blockquote>
              <div className="pt-2 text-xs font-mono text-zinc-400">
                <strong className="text-white block font-bold">Raj Solanki</strong>
                <span>Founder &amp; Creative Director • Ahmedabad, Gujarat</span>
              </div>
            </div>

            {/* Right Column: Craftsmanship Checklist Cards */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5 text-xs font-mono">
              
              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-1.5">
                <div className="text-emerald-400 font-bold text-sm">240–380 GSM</div>
                <div className="font-bold text-white uppercase text-[11px]">Substantial Weight</div>
                <p className="text-zinc-400 text-[10px] leading-relaxed">
                  Bio-washed compact yarn with dense drape.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-1.5">
                <div className="text-emerald-400 font-bold text-sm">ZERO SAG</div>
                <div className="font-bold text-white uppercase text-[11px]">Reinforced Neck</div>
                <p className="text-zinc-400 text-[10px] leading-relaxed">
                  1x1 ribbed collar ribbing with twin-needle stitch.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-1.5">
                <div className="text-emerald-400 font-bold text-sm">HIGH DENSITY</div>
                <div className="font-bold text-white uppercase text-[11px]">Screen Artwork</div>
                <p className="text-zinc-400 text-[10px] leading-relaxed">
                  Formula 1 and tribal graphics that never crack.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-1.5">
                <div className="text-emerald-400 font-bold text-sm">100% PREPAID</div>
                <div className="font-bold text-white uppercase text-[11px]">Direct UPI / Razorpay</div>
                <p className="text-zinc-400 text-[10px] leading-relaxed">
                  Zero gateway fees with real bank settlement.
                </p>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* =========================================================================
          6. WINTER EDITORIAL SPOTLIGHT (HOODIES & FLEECE)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="border border-zinc-200 rounded-3xl p-6 sm:p-10 bg-zinc-50/50">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-3 border-b border-zinc-200 gap-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-500">
                COLD WEATHER EDIT
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-zinc-950 font-display mt-0.5">
                340+ GSM FLEECE &amp; HEAVY HOODIES
              </h2>
            </div>
            <button
              onClick={() => {
                setSelectedCategory('Hoodies');
                navigateTo('shop');
              }}
              className="text-xs font-bold uppercase tracking-wider text-zinc-900 hover:underline flex items-center space-x-1"
            >
              <span>Explore All Cold Weather Pieces</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {products.filter(p => p.category === 'Hoodies' || p.category === 'Sweatshirts').slice(0, 4).map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================================
          7. THE TEE AND TREND ATELIER PROMISE (100% REAL SPECIFICATIONS)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="border border-zinc-200 rounded-3xl p-6 sm:p-10 bg-white shadow-xs">
          
          <div className="text-center max-w-xl mx-auto mb-8 space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-600">
              AUTHENTIC QUALITY PLEDGE
            </span>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-zinc-950 font-display">
              THE TEE &amp; TREND STANDARD
            </h2>
            <p className="text-xs text-zinc-500">
              Every drop engineered by Raj Solanki adheres to strict Indian streetwear manufacturing benchmarks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center font-mono font-bold text-xs shadow-sm">
                  240+
                </div>
                <h3 className="font-extrabold text-base text-zinc-950">240 to 380 GSM Heavyweight</h3>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  Crafted exclusively from 100% bio-washed compact combed cotton yarn. Zero see-through fabric that drapes with substance and retains its structural shape wash after wash.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-200 flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">Fabric Density</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Verified Bio-Washed
                </span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-zinc-900 text-emerald-400 flex items-center justify-center shadow-sm">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-base text-zinc-950">Zero Collar Sag Architecture</h3>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  Custom engineered drop-shoulder boxy cuts featuring reinforced 1x1 heavy ribbed collars with twin-needle stitching that prevents stretching or sagging.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-200 flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">Seam Durability</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Double-Stitched Neck
                </span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-zinc-900 text-amber-400 flex items-center justify-center shadow-sm">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-base text-zinc-950">Direct Merchant Settlement</h3>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  100% genuine prepaid commerce. Every payment via Razorpay or Dynamic UPI QR settles directly into Raj Solanki&apos;s verified SBI merchant account with instant receipt dispatch.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-200 flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">Bank Verification</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Verified SBI Merchant
                </span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* =========================================================================
          8. VIP DROP CLUB NEWSLETTER (15% OFF COUPON VIBE15)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="rounded-3xl bg-zinc-950 p-8 sm:p-12 text-center text-white border border-zinc-800 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-xl mx-auto space-y-4">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
              JOIN THE STREETWEAR DROP CLUB
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight font-display">
              GET 15% OFF YOUR FIRST DROP
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Subscribe for private drop links, restock notifications, and instantly unlock coupon code <strong className="text-white font-mono bg-zinc-800 px-2 py-0.5 rounded">VIBE15</strong>.
            </p>

            <form onSubmit={handleSubscribe} className="pt-2 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email address..."
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
                className="flex-1 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 text-xs focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="py-3 px-6 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
              >
                Join Drop Club
              </button>
            </form>
          </div>
        </div>
      </section>

    </div>
  );
};
