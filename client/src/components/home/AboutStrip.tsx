import React from 'react';
import { Link } from 'react-router-dom';

export const AboutStrip: React.FC = () => {
  return (
    <section className="relative w-full py-28 px-6 bg-raw-bg border-b border-raw-border overflow-hidden">
      {/* Background Graphic Watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5 select-none pointer-events-none">
        <span className="font-display font-black text-[22vw] uppercase tracking-tighter text-raw-cream">
          ATELIER
        </span>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
        {/* Mixed Typographic Title: AB + us (italic serif) + UT */}
        <h2 className="flex items-center justify-center gap-0.5 tracking-tight">
          <span className="font-display font-black text-6xl sm:text-7xl md:text-8xl uppercase text-raw-accent leading-none">
            AB
          </span>
          <span className="font-serif italic font-normal text-5xl sm:text-6xl md:text-7xl text-raw-cream lowercase leading-none mx-1">
            us
          </span>
          <span className="font-display font-black text-6xl sm:text-7xl md:text-8xl uppercase text-raw-accent leading-none">
            UT
          </span>
        </h2>

        {/* Short Cream Uppercase Description */}
        <p className="font-mono text-xs md:text-sm uppercase tracking-widest text-raw-cream/90 max-w-2xl mx-auto leading-relaxed">
          DRIP SENSE IS MORE THAN CLOTHING, IT&apos;S A CULTURE. BORN FROM RAW STREETWEAR SILHOUETTES, DRIVEN BY FABRIC INTEGRITY AND TAILORED PROPORTIONS. HEAVYWEIGHT FABRICS DEFINE THOSE WHO WEAR WITHOUT COMPROMISE.
        </p>

        {/* Outlined View More Button */}
        <div className="pt-4">
          <Link
            to="/about"
            className="inline-block px-8 py-3 border border-raw-cream text-raw-cream font-mono text-xs uppercase tracking-widest hover:bg-raw-cream hover:text-black transition-colors"
          >
            VIEW MORE
          </Link>
        </div>
      </div>
    </section>
  );
};
