import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, Award, HeartHandshake, Layers, CheckCircle2, ArrowRight, Truck, CreditCard, Star } from 'lucide-react';

export const About = () => {
  const { navigateTo } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-14 bg-white text-zinc-900">
      
      {/* 1. MANIFESTO HERO */}
      <section className="bg-zinc-950 rounded-3xl p-10 sm:p-16 text-center max-w-4xl mx-auto text-white border border-zinc-800 shadow-2xl space-y-5">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-zinc-900 border border-zinc-700 text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400">
          THE TEE AND TREND MANIFESTO
        </div>
        <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight font-display leading-none">
          WEAR YOUR <span className="text-emerald-400">VIBE.</span>
        </h1>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl mx-auto">
          Built by <strong className="text-white font-bold">TEE AND TREND</strong> out of frustration with flimsy fast-fashion tees. We craft heavyweight 240+ GSM urban streetwear for those who treat style as an uncompromising form of self-expression.
        </p>
        <button
          onClick={() => navigateTo('shop')}
          className="inline-flex items-center space-x-2 py-3 px-7 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-xs uppercase tracking-widest transition-all shadow-lg"
        >
          <span>Explore the Atelier</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 2. BRAND STORY */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-xl border border-zinc-200">
          <img
            src="/images/IMG_0851_JPG_jpeg_8669.jpg"
            alt="TEE AND TREND Atelier"
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">HEAVYWEIGHT STREETWEAR ATELIER</span>
            <h3 className="text-2xl sm:text-3xl font-black text-white font-display mt-1">TEE AND TREND</h3>
            <p className="text-xs text-zinc-300 mt-1 italic leading-relaxed">
              &ldquo;Streetwear isn&apos;t just clothing — it&apos;s the rhythm of our cities and the identity of our youth.&rdquo;
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-600 block mb-1">THE ATELIER VISION</span>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight font-display leading-tight">
              ENGINEERED IN INDIA. <span className="text-zinc-400">RESPECTED GLOBALLY.</span>
            </h2>
          </div>
          
          <div className="space-y-3 text-xs sm:text-sm text-zinc-600 leading-relaxed">
            <p>
              When TEE AND TREND sketched its first silhouettes, the goal was simple yet uncompromising: build garments that rival the structural weight, feel, and drape of international streetwear giants — right here from Indian looms.
            </p>
            <p>
              Every single t-shirt begins with 100% compact combed cotton, spun at high densities ranging from 240 to 380 GSM. The result is a substantial, drape-retaining fabric that holds its shape through countless wears and washes without collar deformation or seam twist.
            </p>
            <p>
              We don&apos;t do mass-market disposable fast fashion. All orders are processed through verified merchant accounts with exact amount-locked Dynamic UPI QR and Razorpay, ensuring 100% transparent and safe commerce directly from our Ahmedabad atelier.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs pt-2">
            <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200">
              <span className="text-zinc-400 block text-[10px] font-mono font-bold uppercase tracking-wider mb-1">Fabric Standard</span>
              <span className="font-black text-zinc-950 text-base">240 to 380 GSM</span>
              <span className="text-zinc-500 block text-[11px]">combed cotton</span>
            </div>
            <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200">
              <span className="text-zinc-400 block text-[10px] font-mono font-bold uppercase tracking-wider mb-1">Payment Trust</span>
              <span className="font-black text-emerald-700 text-base">100% Prepaid</span>
              <span className="text-zinc-500 block text-[11px]">via UPI &amp; Razorpay</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE BRAND PILLARS */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: ShieldCheck,
            color: 'bg-zinc-100 text-zinc-700',
            title: 'Zero Shrinkage Guarantee',
            desc: 'Every fabric batch undergoes double bio-washing and pre-shrinking before cutting. What fits you on day one will fit you on day 500.'
          },
          {
            icon: Award,
            color: 'bg-amber-50 text-amber-600',
            title: 'High-Density Screen Printing',
            desc: 'German eco-friendly plastisol and puff inks that will not crack, peel, or fade under standard wash cycles for the life of the garment.'
          },
          {
            icon: HeartHandshake,
            color: 'bg-emerald-50 text-emerald-600',
            title: 'Direct Customer Support',
            desc: 'Chat directly with the TEE AND TREND team on WhatsApp for sizing, fit advice, order tracking, or exchange — zero corporate barrier.'
          }
        ].map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <div key={idx} className="p-6 sm:p-8 rounded-3xl bg-zinc-50 border border-zinc-200 space-y-4">
              <div className={`w-12 h-12 rounded-2xl ${pillar.color} flex items-center justify-center`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-zinc-950">{pillar.title}</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">{pillar.desc}</p>
            </div>
          );
        })}
      </section>

      {/* 4. THE NUMBERS */}
      <section className="bg-zinc-950 rounded-3xl p-10 sm:p-14 text-white border border-zinc-800">
        <div className="text-center mb-10">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400">ATELIER BY THE NUMBERS</span>
          <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight font-display mt-1">THE FACTS SPEAK</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { number: '24+', label: 'Catalog Silhouettes', sub: 'Across 4 categories' },
            { number: '240+', label: 'GSM Cotton Standard', sub: 'All collections' },
            { number: '5', label: 'Core Colorways', sub: 'Per product series' },
            { number: '48h', label: 'Dispatch Timeline', sub: 'From order confirmation' },
          ].map((stat, i) => (
            <div key={i} className="space-y-1">
              <div className="text-4xl sm:text-5xl font-black text-emerald-400 font-display">{stat.number}</div>
              <div className="font-bold text-white text-sm">{stat.label}</div>
              <div className="text-xs text-zinc-500">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CONTACT & REACH US */}
      <section className="border border-zinc-200 rounded-3xl p-6 sm:p-10 space-y-6">
        <div className="text-center">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-zinc-500">GET IN TOUCH</span>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight font-display mt-1">CONTACT THE ATELIER</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <a
            href="https://wa.me/919601570814?text=Hi%20TEE%20AND%20TREND,%20I%20have%20an%20inquiry"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center p-6 rounded-2xl bg-zinc-50 border border-zinc-200 hover:border-zinc-900 transition-all space-y-3 text-center group"
          >
            <div className="w-12 h-12 rounded-2xl bg-zinc-200 text-zinc-700 flex items-center justify-center group-hover:bg-zinc-900 group-hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            </div>
            <div>
              <div className="font-bold text-sm text-zinc-950">TEE AND TREND Support</div>
              <div className="text-xs text-zinc-500 font-mono mt-1 break-all">Direct WhatsApp Desk</div>
            </div>
          </a>

          <a
            href="https://wa.me/919601570814?text=Hi%20TEE%20AND%20TREND,%20I%20have%20a%20query"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center p-6 rounded-2xl bg-zinc-50 border border-zinc-200 hover:border-emerald-500 transition-all space-y-3 text-center group"
          >
            <div className="w-12 h-12 rounded-2xl bg-zinc-200 text-zinc-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            </div>
            <div>
              <div className="font-bold text-sm text-zinc-950">WhatsApp Concierge</div>
              <div className="text-xs text-zinc-500 font-mono mt-1">+91 96015 70814</div>
              <div className="text-[10px] text-emerald-600 font-bold mt-0.5 uppercase tracking-wide">Customisation &amp; Support</div>
            </div>
          </a>

          <div className="flex flex-col items-center p-6 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-zinc-200 text-zinc-700 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            </div>
            <div>
              <div className="font-bold text-sm text-zinc-950">Atelier Address</div>
              <div className="text-xs text-zinc-500 mt-1">Ahmedabad, Gujarat</div>
              <div className="text-xs text-zinc-500 font-mono">380054, India</div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SHOP CTA */}
      <section className="text-center space-y-4 pb-4">
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight font-display">
          READY TO WEAR YOUR VIBE?
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => navigateTo('shop')}
            className="py-3 px-8 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs uppercase tracking-widest inline-flex items-center space-x-2"
          >
            <span>Shop All Drops</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigateTo('collections')}
            className="py-3 px-7 rounded-xl border border-zinc-300 hover:border-zinc-900 text-zinc-900 font-bold text-xs uppercase tracking-widest transition-all"
          >
            View Lookbook
          </button>
        </div>
      </section>

    </div>
  );
};
