import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, Award, Zap, Compass, Users, Sparkles, HeartHandshake } from 'lucide-react';

export const About = () => {
  const { navigateTo } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20">
      
      {/* 1. HERO SECTION */}
      <section className="text-center max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#151515] border border-[#C6FF00]/40 text-[#C6FF00] text-xs font-mono font-bold tracking-widest uppercase">
          <span>THE TEE AND TREND MANIFESTO</span>
        </div>

        <h1 className="font-display font-black text-5xl sm:text-7xl uppercase tracking-tighter text-white leading-none">
          WEAR YOUR <span className="text-[#C6FF00] text-lime-glow">VIBE.</span>
        </h1>

        <p className="text-base sm:text-xl text-zinc-300 font-sans font-light leading-relaxed">
          Founded by <strong className="text-white font-bold">Raj Solanki</strong>, TEE AND TREND was born out of frustration with flimsy, paper-thin fast-fashion t-shirts. We exist to engineer high-density, heavyweight urban streetwear for those who treat style as an uncompromising form of self-expression.
        </p>
      </section>

      {/* 2. FOUNDER STORY */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl">
          <img
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=80"
            alt="Raj Solanki Founder"
            className="w-full h-full object-cover object-top filter grayscale contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <span className="text-xs font-mono text-[#C6FF00] uppercase tracking-wider font-bold">FOUNDER &amp; CREATIVE DIRECTOR</span>
            <h3 className="font-display font-black text-2xl text-white">Raj Solanki</h3>
            <p className="text-xs font-mono text-zinc-300 mt-1">"Streetwear isn't just clothing; it's the rhythm of our cities and the rebellion of our youth."</p>
          </div>
        </div>

        <div className="space-y-6 text-sm text-zinc-300 leading-relaxed font-sans">
          <span className="text-xs font-mono font-black text-[#C6FF00] uppercase tracking-widest">
            THE ATELIER VISION
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white leading-tight">
            ENGINEERED IN INDIA. RESPECTED GLOBALLY.
          </h2>
          <p>
            When Raj Solanki sketched the first TEE AND TREND silhouettes, the goal was simple yet audacious: create garments that rival the structural weight and drape of Japanese and European streetwear giants like Fear of God, Represent, and Corteiz, right here from Indian looms.
          </p>
          <p>
            Every single t-shirt starts with 100% compact combed cotton, spun at high densities ranging from 260 to 310 GSM. The result is a substantial, drape-retaining heavyweight fabric that holds its shape through countless wears and washes.
          </p>
          <p>
            We don't do mass conveyor-belt fast fashion. Our pieces are dropped in numbered, limited capsules. Once a batch is archived, it becomes a collector's grail.
          </p>

          <div className="pt-4 border-t border-zinc-800 grid grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <div className="text-2xl font-black text-[#C6FF00]">12,000+</div>
              <div className="text-zinc-500">Streetwear Lovers Served</div>
            </div>
            <div>
              <div className="text-2xl font-black text-white">280+ GSM</div>
              <div className="text-zinc-500">Industry-Leading Cotton Density</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE PILLARS */}
      <section className="space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
            UNCOMPROMISING STANDARDS
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white mt-1">
            WHAT SETS TEE AND TREND APART
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-xl bg-[#151515] border border-zinc-800 space-y-4">
            <div className="p-3 w-fit rounded-lg bg-[#1D1D1D] text-[#C6FF00] border border-zinc-700">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-display font-black text-xl text-white uppercase tracking-tight">
              280+ GSM French Terry
            </h3>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              Nearly double the weight of ordinary tees. The heavy knit creates that sought-after boxy drape that hangs off the body with effortless swagger.
            </p>
          </div>

          <div className="p-8 rounded-xl bg-[#151515] border border-zinc-800 space-y-4">
            <div className="p-3 w-fit rounded-lg bg-[#1D1D1D] text-[#C6FF00] border border-zinc-700">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display font-black text-xl text-white uppercase tracking-tight">
              Non-Roll Ribbed Collars
            </h3>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              We reinforced our 1.25" neck ribbing with elastane and double-needle topstitching so your collar stays crisp and never turns into "bacon neck."
            </p>
          </div>

          <div className="p-8 rounded-xl bg-[#151515] border border-zinc-800 space-y-4">
            <div className="p-3 w-fit rounded-lg bg-[#1D1D1D] text-[#C6FF00] border border-zinc-700">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-display font-black text-xl text-white uppercase tracking-tight">
              Ethical Artisanal Craft
            </h3>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              Our craftsmen in Gujarat work in safe, fair-wage conditions. Each acid wash piece is hand-treated with non-toxic, eco-conscious dyes.
            </p>
          </div>
        </div>
      </section>

      {/* 4. CTA */}
      <section className="text-center py-12 border-t border-zinc-800">
        <h3 className="font-display font-black text-3xl uppercase tracking-tight text-white mb-4">
          READY TO ELEVATE YOUR STREET ROTATION?
        </h3>
        <button
          onClick={() => navigateTo('shop')}
          className="px-8 py-4 rounded bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase font-mono tracking-widest shadow-xl shadow-[#C6FF00]/20 transition-all"
        >
          Explore All Available Drops
        </button>
      </section>

    </div>
  );
};
