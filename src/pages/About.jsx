import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, Award, Zap, Compass, Users, Sparkles, HeartHandshake, CheckCircle2, ArrowRight } from 'lucide-react';

export const About = () => {
  const { navigateTo } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-12 bg-[#F1F2F4]">
      
      {/* 1. HERO SECTION */}
      <section className="bg-white rounded-2xl border border-gray-200 p-8 sm:p-12 text-center max-w-4xl mx-auto shadow-xs space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
          <span>THE TEE AND TREND MANIFESTO</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight">
          WEAR YOUR <span className="text-blue-600">VIBE.</span>
        </h1>

        <p className="text-xs sm:text-base text-gray-600 leading-relaxed max-w-2xl mx-auto">
          Founded and curated by <strong className="text-gray-900 font-bold">Raj Solanki</strong>, TEE AND TREND was born out of frustration with flimsy fast-fashion tees. We build heavyweight 240+ GSM urban streetwear for those who treat style as an uncompromising form of self-expression.
        </p>
      </section>

      {/* 2. FOUNDER STORY */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="relative aspect-[4/5] rounded-xl overflow-hidden shadow-sm border border-gray-200">
          <img
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=80"
            alt="Raj Solanki Founder"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">FOUNDER &amp; CREATIVE DIRECTOR</span>
            <h3 className="text-xl sm:text-2xl font-black text-white">Raj Solanki</h3>
            <p className="text-xs text-gray-200 mt-1 italic">
              &ldquo;Streetwear isn&apos;t just clothing; it&apos;s the rhythm of our cities and the identity of our youth.&rdquo;
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-gray-700 leading-relaxed">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
            THE ATELIER VISION
          </span>
          <h2 className="text-xl sm:text-3xl font-black text-gray-900 leading-tight">
            ENGINEERED IN INDIA. RESPECTED GLOBALLY.
          </h2>
          <p>
            When Raj Solanki sketched the first TEE AND TREND silhouettes, the goal was simple yet uncompromising: create garments that rival the structural weight, feel, and drape of international streetwear giants, right here from Indian looms.
          </p>
          <p>
            Every single t-shirt begins with 100% compact combed cotton, spun at high densities ranging from 240 to 310 GSM. The result is a substantial, drape-retaining heavyweight fabric that holds its shape through countless wears and washes.
          </p>
          <p>
            We don&apos;t do mass disposable fast fashion. All orders are processed directly through verified merchant accounts with exact amount-locked Dynamic UPI QR and Razorpay, ensuring 100% transparent and safe commerce.
          </p>

          <div className="pt-4 border-t border-gray-200 grid grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl">
              <span className="text-gray-400 block text-[10px] font-bold uppercase">Fabric Standard</span>
              <span className="font-extrabold text-gray-900 text-sm">240 to 310 GSM Cotton</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <span className="text-gray-400 block text-[10px] font-bold uppercase">Payment Trust</span>
              <span className="font-extrabold text-blue-600 text-sm">100% Prepaid via UPI</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE PILLARS */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-gray-900">Zero Shrinkage Guarantee</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Every fabric batch undergoes double bio-washing and pre-shrinking before cutting. What fits you on day one will fit you on day 500.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-gray-900">High-Density Screen Printing</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Our back-prints utilize German eco-friendly plastisol and puff inks that will not crack, peel, or fade under standard wash cycles.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-gray-900">Customer Direct Support</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Direct access to our customer care team and founder Raj Solanki for instant size exchanges, tracking updates, and assistance.
          </p>
        </div>
      </section>

      {/* 4. CTA STRIP */}
      <section className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white rounded-2xl p-8 text-center space-y-4 shadow-sm">
        <h2 className="text-2xl sm:text-3xl font-black">
          Ready to Upgrade Your Streetwear Rotation?
        </h2>
        <p className="text-xs sm:text-sm text-blue-100 max-w-md mx-auto">
          Explore our limited production drops. Once archived, designs are never re-printed.
        </p>
        <button
          onClick={() => navigateTo('shop')}
          className="px-6 py-3 rounded-xl bg-white text-gray-900 hover:bg-gray-100 font-extrabold text-xs shadow-md inline-flex items-center space-x-2 transition-all"
        >
          <span>Shop Complete Catalog</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

    </div>
  );
};
