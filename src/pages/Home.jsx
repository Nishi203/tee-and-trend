import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { 
  ArrowRight, 
  Flame, 
  Clock, 
  ShieldCheck, 
  Star, 
  Zap, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Truck,
  RotateCcw,
  CreditCard,
  Tag,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';

export const Home = () => {
  const { 
    products, 
    navigateTo, 
    setSelectedCategory, 
    showToast 
  } = useStore();

  const [activeBanner, setActiveBanner] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Live Deals Countdown Timer (Hours : Minutes : Seconds)
  const [timer, setTimer] = useState({ hours: 4, minutes: 38, seconds: 45 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Commercial Flipkart / Myntra Banner Slider
  const promoBanners = [
    {
      badge: "THE BIG STREETWEAR FESTIVAL",
      badgeColor: "bg-red-600 text-white",
      title: "OVERSIZED STREET DROPS",
      discount: "FLAT 40% - 60% OFF",
      subtitle: "100% Super-Combed Cotton • 240+ GSM Heavyweight • Starting from ₹950",
      cta: "Shop The Sale",
      category: "Oversized",
      image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80",
      bgGradient: "from-blue-900 via-indigo-900 to-slate-900"
    },
    {
      badge: "DYNAMIC AMOUNT-LOCKED UPI",
      badgeColor: "bg-green-600 text-white",
      title: "INSTANT ₹100 CASH DISCOUNT",
      discount: "SCAN & PAY WITH ZERO EXTRA FEES",
      subtitle: "Pre-filled exact price on GPay, PhonePe & Paytm • Free Express Delivery",
      cta: "Claim Discount",
      category: "all",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80",
      bgGradient: "from-emerald-900 via-teal-900 to-slate-900"
    },
    {
      badge: "LIMITED VAULT RELEASE",
      badgeColor: "bg-amber-500 text-gray-900 font-extrabold",
      title: "ACID WASH & VINTAGE PATINA",
      discount: "HEAVY FRENCH TERRY 280 GSM",
      subtitle: "Individually hand-distressed drop-shoulder silhouettes by Raj Solanki",
      cta: "Explore Acid Wash",
      category: "Acid Wash",
      image: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?auto=format&fit=crop&w=1200&q=80",
      bgGradient: "from-purple-900 via-violet-950 to-slate-900"
    }
  ];

  // Auto slide promo banners every 5 seconds
  useEffect(() => {
    const bannerTimer = setInterval(() => {
      setActiveBanner(prev => (prev + 1) % promoBanners.length);
    }, 5000);
    return () => clearInterval(bannerTimer);
  }, [promoBanners.length]);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      showToast('Exclusive 15% VIP coupon code VIBE15 unlocked!', 'success');
      setNewsletterEmail('');
    }
  };

  // Circular / Pill Categories for top strip
  const quickCategories = [
    { name: "⚡ Super Deals", cat: "all", img: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=150&q=80" },
    { name: "👕 Oversized", cat: "Oversized", img: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=150&q=80" },
    { name: "🎨 Back Prints", cat: "Graphic Back-Print", img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=150&q=80" },
    { name: "🌪 Acid Wash", cat: "Acid Wash", img: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=150&q=80" },
    { name: "👑 240+ GSM", cat: "Heavyweight Basics", img: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=150&q=80" },
    { name: "🏷 Under ₹999", cat: "under-999", img: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?auto=format&fit=crop&w=150&q=80" },
    { name: "🔥 Bestsellers", cat: "all", img: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=150&q=80" },
  ];

  const dealsProducts = products.slice(0, 4);
  const trendingProducts = products.filter(p => p.isTrending);
  const bestSellers = products.filter(p => p.isBestSeller);

  return (
    <div className="space-y-6 sm:space-y-8 pb-16 bg-[#F1F2F4]">
      
      {/* 1. FLIPKART STYLE CATEGORY CIRCULAR THUMBNAILS STRIP */}
      <section className="bg-white border-b border-gray-200 py-3 shadow-xs">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between overflow-x-auto scrollbar-none gap-4 sm:gap-8 py-1">
            {quickCategories.map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSelectedCategory(item.cat);
                  navigateTo('shop');
                }}
                className="flex flex-col items-center flex-shrink-0 group focus:outline-none"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden p-0.5 border-2 border-gray-200 group-hover:border-blue-600 transition-all shadow-xs group-hover:scale-105 bg-gray-50">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <span className="mt-1.5 text-[11px] sm:text-xs font-semibold text-gray-700 group-hover:text-blue-600 transition-colors whitespace-nowrap">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. PROMOTIONAL CAROUSEL BANNER (Flipkart / Myntra Style) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="relative rounded-2xl overflow-hidden shadow-md">
          {promoBanners.map((slide, index) => {
            const isActive = index === activeBanner;
            return (
              <div
                key={index}
                className={`transition-opacity duration-700 ${
                  isActive ? 'block opacity-100' : 'hidden opacity-0'
                }`}
              >
                <div className={`relative min-h-[320px] sm:min-h-[400px] flex items-center bg-gradient-to-r ${slide.bgGradient} text-white p-6 sm:p-12 overflow-hidden`}>
                  
                  {/* Background overlay image with mask */}
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="absolute right-0 top-0 bottom-0 w-full sm:w-2/3 h-full object-cover object-center opacity-35 sm:opacity-45 mix-blend-overlay"
                  />
                  
                  <div className="relative z-10 max-w-xl space-y-3 sm:space-y-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${slide.badgeColor}`}>
                      {slide.badge}
                    </span>

                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
                      {slide.title}
                    </h1>

                    <div className="text-xl sm:text-3xl font-extrabold text-amber-300">
                      {slide.discount}
                    </div>

                    <p className="text-xs sm:text-sm text-gray-200 line-clamp-2">
                      {slide.subtitle}
                    </p>

                    <div className="pt-2 flex items-center space-x-3">
                      <button
                        onClick={() => {
                          setSelectedCategory(slide.category);
                          navigateTo('shop');
                        }}
                        className="py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                      >
                        <span>{slide.cta}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          setSelectedCategory('under-999');
                          navigateTo('shop');
                        }}
                        className="py-3 px-5 rounded-xl bg-white/15 hover:bg-white/25 text-white backdrop-blur-md font-bold text-xs sm:text-sm border border-white/20 transition-all"
                      >
                        Drops from ₹950
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}

          {/* Carousel Arrows */}
          <button
            onClick={() => setActiveBanner(prev => (prev - 1 + promoBanners.length) % promoBanners.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-gray-800 shadow-md flex items-center justify-center transition-all z-20"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveBanner(prev => (prev + 1) % promoBanners.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-gray-800 shadow-md flex items-center justify-center transition-all z-20"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dot Indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
            {promoBanners.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveBanner(i)}
                className={`h-2 rounded-full transition-all ${
                  activeBanner === i ? 'w-6 bg-white' : 'w-2 bg-white/50'
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* 3. ASSURANCE & TRUST STRIP (Flipkart / Amazon 4 Pillars) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">100% Prepaid Safe</div>
              <div className="text-[11px] text-gray-500">Dynamic UPI QR &amp; Razorpay</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">Free Express Shipping</div>
              <div className="text-[11px] text-gray-500">On all orders above ₹999</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">7-Day Replacement</div>
              <div className="text-[11px] text-gray-500">Hassle-free size exchange</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">100% Original Brand</div>
              <div className="text-[11px] text-gray-500">Founder: Raj Solanki</div>
            </div>
          </div>

        </div>
      </section>

      {/* 4. FLIPKART STYLE "DEAL OF THE DAY" WITH TICKING CLOCK */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 sm:p-6">
          
          {/* Header Row with Timer & View All */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4 mb-5">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-red-600 text-white flex items-center justify-center shadow-sm">
                <Flame className="w-5 h-5 fill-white" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-gray-900 leading-tight">
                  DEALS OF THE DAY
                </h2>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <span>Flash Discounts Ending in:</span>
                  <div className="flex items-center space-x-1 font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                    <Clock className="w-3.5 h-3.5 mr-0.5" />
                    <span>{String(timer.hours).padStart(2, '0')}h : {String(timer.minutes).padStart(2, '0')}m : {String(timer.seconds).padStart(2, '0')}s</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedCategory('all');
                navigateTo('shop');
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all"
            >
              View All Deals
            </button>
          </div>

          {/* 4 Column Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {dealsProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>

        </div>
      </section>

      {/* 5. MYNTRA STYLE CATEGORY SHOWCASE TILES */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-xl mx-auto mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Handcrafted Street Silhouettes
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900">
            EXPLORE BY CATEGORY
          </h2>
          <p className="text-xs text-gray-500">
            Heavyweight combed cotton, drop shoulder cuts, and artisanal washes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Oversized */}
          <div 
            onClick={() => {
              setSelectedCategory('Oversized');
              navigateTo('shop');
            }}
            className="group relative h-80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80"
              alt="Oversized Tees"
              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                Starting ₹950
              </span>
              <h3 className="text-lg font-bold">Oversized Drop-Shoulder</h3>
              <p className="text-xs text-gray-300">Relaxed boxy cut for everyday street culture.</p>
            </div>
          </div>

          {/* Card 2: Graphic Back-Prints */}
          <div 
            onClick={() => {
              setSelectedCategory('Graphic Back-Print');
              navigateTo('shop');
            }}
            className="group relative h-80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80"
              alt="Graphic Back Prints"
              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                High-Density Puff Print
              </span>
              <h3 className="text-lg font-bold">Graphic Back-Prints</h3>
              <p className="text-xs text-gray-300">Statement artwork engineered to turn heads.</p>
            </div>
          </div>

          {/* Card 3: Acid Wash */}
          <div 
            onClick={() => {
              setSelectedCategory('Acid Wash');
              navigateTo('shop');
            }}
            className="group relative h-80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80"
              alt="Acid Wash Vault"
              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-green-400">
                Artisanal Patina
              </span>
              <h3 className="text-lg font-bold">Acid Wash Series</h3>
              <p className="text-xs text-gray-300">Individually hand-treated vintage wash finishes.</p>
            </div>
          </div>

          {/* Card 4: Heavyweight Basics */}
          <div 
            onClick={() => {
              setSelectedCategory('Heavyweight Basics');
              navigateTo('shop');
            }}
            className="group relative h-80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80"
              alt="280+ GSM Heavyweight"
              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                280+ GSM Terry
              </span>
              <h3 className="text-lg font-bold">Heavyweight Vault</h3>
              <p className="text-xs text-gray-300">Substantial luxury drape that never loses shape.</p>
            </div>
          </div>

        </div>
      </section>

      {/* 6. AMAZON STYLE "TRENDING STREETWEAR DROPS" SHELF */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 sm:p-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-gray-900 leading-tight">
                TRENDING IN STREETWEAR
              </h2>
              <p className="text-xs text-gray-500">
                Top rated picks chosen by verified buyers this week
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedCategory('all');
                navigateTo('shop');
              }}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>Explore All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {trendingProducts.slice(0, 4).map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. FOUNDER BRAND STORY & DIRECT MERCHANT QUALITY SEAL */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 rounded-2xl text-white p-6 sm:p-10 shadow-md relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>DIRECT FROM FOUNDER &amp; DESIGNER</span>
            </span>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              WEAR YOUR VIBE.
            </h2>

            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              TEE AND TREND is created by <strong className="text-white">Raj Solanki</strong> with one clear mission: to bring world-class, heavyweight 240+ GSM street fashion to India without luxury markups. All payments go directly through verified merchant accounts with zero middlemen.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-blue-200">
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span>100% Combed Compact Cotton</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span>Zero Shrinkage Guarantee</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span>Instant Dynamic UPI Discount</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FLIPKART STYLE VERIFIED CUSTOMER REVIEWS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6">
          <div className="text-center max-w-md mx-auto mb-6">
            <h2 className="text-lg sm:text-xl font-black text-gray-900">
              CUSTOMER LOVE &amp; RATINGS
            </h2>
            <div className="flex items-center justify-center space-x-1 text-amber-500 mt-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
              <span className="text-xs font-bold text-gray-700 ml-1.5">
                4.9 / 5.0 (2,400+ Verified Buyers)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-1 text-green-700 font-bold text-xs mb-2">
                  <span className="px-1.5 py-0.5 rounded bg-green-700 text-white flex items-center">
                    5 ★
                  </span>
                  <span>Superb Quality 280 GSM</span>
                </div>
                <p className="text-xs text-gray-600 italic">
                  &ldquo;The fabric thickness is unreal! Scanned the UPI QR code and paid directly with ₹950 prefilled on PhonePe. Delivery reached Ahmedabad in just 24 hours.&rdquo;
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
                <span className="font-bold text-gray-900">Rohan Mehta</span>
                <span className="text-green-600 font-semibold">✓ Verified Buyer</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-1 text-green-700 font-bold text-xs mb-2">
                  <span className="px-1.5 py-0.5 rounded bg-green-700 text-white flex items-center">
                    5 ★
                  </span>
                  <span>Perfect Streetwear Oversized Fit</span>
                </div>
                <p className="text-xs text-gray-600 italic">
                  &ldquo;The drop shoulders and collar ribbing are top tier. I love that I logged in with my Google account seamlessly before buying. Raj Solanki has nailed this brand.&rdquo;
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
                <span className="font-bold text-gray-900">Aditya Roy</span>
                <span className="text-green-600 font-semibold">✓ Verified Buyer</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-1 text-green-700 font-bold text-xs mb-2">
                  <span className="px-1.5 py-0.5 rounded bg-green-700 text-white flex items-center">
                    5 ★
                  </span>
                  <span>Acid Wash Grails Are Premium</span>
                </div>
                <p className="text-xs text-gray-600 italic">
                  &ldquo;Usually acid wash from other stores bleeds or shrinks after wash, but TEE AND TREND cotton is 100% pre-shrunk. Absolutely worth every rupee.&rdquo;
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
                <span className="font-bold text-gray-900">Sneha Patel</span>
                <span className="text-green-600 font-semibold">✓ Verified Buyer</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 9. VIP NEWSLETTER DISCOUNT BAR */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Join 50,000+ Fashion Insiders
            </span>
            <h3 className="text-lg sm:text-xl font-black text-gray-900">
              Get 15% OFF on your first streetwear drop
            </h3>
            <p className="text-xs text-gray-500">
              Receive secret drop links, VIP access codes, and flash sale notifications.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full md:w-auto flex items-center gap-2">
            <input
              type="email"
              required
              placeholder="Enter your email address..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="px-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-72"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all whitespace-nowrap"
            >
              Get Code
            </button>
          </form>
        </div>
      </section>

    </div>
  );
};
