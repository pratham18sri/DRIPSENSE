import React from 'react';
import { Link } from 'react-router-dom';
import { VerticalProductMarquee } from './VerticalProductMarquee.js';

interface CampaignHeroProps {
  products?: any[];
}

export const CampaignHero: React.FC<CampaignHeroProps> = ({ products = [] }) => {
  return (
    <section className="relative w-full pt-16 md:pt-0 min-h-[90vh] flex flex-col md:flex-row border-b border-raw-border overflow-hidden">
      {/* LEFT PANEL (~70% Width): Large Fashion Campaign */}
      <div className="relative w-full md:w-[70%] min-h-[580px] md:min-h-[88vh] bg-gradient-to-br from-[#141212] via-[#1C1212] to-[#0E0B0B] flex flex-col justify-end p-6 md:p-14 overflow-hidden group">
        {/* Editorial Background Art with Atmospheric Shadows */}
        <div className="absolute inset-0 opacity-20 mix-blend-overlay bg-[radial-gradient(#F0EFDA_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {/* Ambient Backlight Glow centered behind garments */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#FF1717]/12 rounded-full blur-3xl pointer-events-none" />

        {/* Top-Left Official Transparent Brand Logo (No Cream Rounded Box) */}
        <div className="absolute top-5 left-5 md:top-7 md:left-10 z-20">
          <Link
            to="/"
            className="group/hero-logo flex items-center gap-3 transition-transform duration-200 hover:scale-105 focus:outline-none"
            aria-label="Drip sense Home"
          >
            <img
              src="/logo/drip-sense-logo.png"
              alt="Drip sense"
              className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.9)]"
            />
          </Link>
        </div>

        {/* Center Garments Layer: Real Approved Drip sense Collection */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-60 md:opacity-80">
          <div className="flex gap-6 items-end transform translate-y-8">
            <img
              src="/uploads/articles/ds-spine-star-panelled-tee/wardrobe-cutout-v2.png"
              alt="Drip sense Acid-Wash Spine Star Tee"
              className="h-[400px] sm:h-[460px] object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.85)]"
            />
            <img
              src="/uploads/articles/ds-raw-seam-eye-star-tee/wardrobe-cutout-v2.png"
              alt="Drip sense Raw-Seam Eye Star Tee"
              className="h-[420px] sm:h-[480px] object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.85)] hidden sm:block"
            />
          </div>
        </div>

        {/* Bottom-Left Typography Lockup */}
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="font-mono text-xs md:text-sm uppercase tracking-widest text-raw-cream/85 block">
            DRESS THE UNCONVENTIONAL
          </span>

          <h1
            className="font-condensed font-semibold uppercase text-raw-cream tracking-tight leading-[1.02]"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5.25rem)' }}
          >
            WEAR THE STREETWEAR <span className="text-raw-accent">&quot;DRIP SENSE&quot;</span>
          </h1>

          <p className="text-sm sm:text-base text-raw-muted pt-1 max-w-lg leading-relaxed">
            Graphic tees, panelled jerseys, zip hoodies, and wide-leg lowers crafted under the Drip sense identity.
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <Link
              to="/shop"
              className="px-6 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-condensed font-semibold text-sm md:text-base tracking-wider uppercase transition-colors"
            >
              EXPLORE COLLECTION
            </Link>
            <a
              href="#wardrobe"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('wardrobe')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3 border border-raw-border bg-raw-bg/85 text-raw-cream hover:border-raw-accent hover:text-raw-accent font-mono text-xs md:text-sm tracking-wider uppercase transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>EXPLORE WARDROBE ↓</span>
            </a>
            <Link
              to="/drops"
              className="px-5 py-3 text-raw-muted hover:text-raw-cream font-mono text-xs md:text-sm tracking-wider uppercase transition-colors"
            >
              VIEW DROPS ↗
            </Link>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL (~30% Width): Continuous Top-to-Bottom Moving Garment Showcase */}
      <VerticalProductMarquee products={products} />
    </section>
  );
};
