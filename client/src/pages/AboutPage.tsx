import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, ShieldCheck, Sparkles, Feather } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-raw-bg pt-28 pb-24 text-raw-cream">
      {/* Hero Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-16 border-b border-raw-border pb-12">
        <span className="font-mono text-xs uppercase tracking-widest text-raw-accent block mb-3">
          [ THE ATELIER PHILOSOPHY ]
        </span>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h1 className="font-display font-black text-5xl sm:text-7xl lg:text-8xl uppercase tracking-tighter leading-none">
            ARCHITECTURAL <br />
            <span className="font-serif italic font-normal text-raw-muted normal-case">everyday</span> FORM
          </h1>
          <p className="font-mono text-xs sm:text-sm text-raw-muted max-w-md leading-relaxed uppercase">
            Founded with the belief that garments are structural wearable spaces. Minimalist geometry, custom-milled heavy cottons, and timeless silhouette discipline.
          </p>
        </div>
      </section>

      {/* Main Narrative Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20">
        <div className="lg:col-span-5 relative aspect-[4/5] bg-raw-surface border border-raw-border overflow-hidden">
          <img
            src="/uploads/collection/cloth_10.webp"
            alt="Drip sense Studio Craft"
            className="w-full h-full object-contain p-8 drop-shadow-2xl"
          />
          <div className="absolute bottom-4 left-4 right-4 bg-raw-bg/90 border border-raw-border p-3 font-mono text-[10px] text-raw-muted uppercase">
            PATTERN CAD REF // DS-010-STREETWEAR-JACKET
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <div className="border-l-2 border-raw-accent pl-4">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
              ENGINEERED SILHOUETTES, NOT SEASONAL TRENDS
            </h2>
          </div>
          <p className="font-mono text-xs sm:text-sm text-raw-muted leading-relaxed">
            Drip sense operates as an independent streetwear and contemporary design studio based in India. We abandon high-turnover fast-fashion calendars in favor of disciplined drops: limited batches created from dense, French terry, loopback knits, and structural raw cotton twills.
          </p>
          <p className="font-mono text-xs sm:text-sm text-raw-muted leading-relaxed">
            Every garment begins with bespoke measurements. We obsess over shoulder drop, collar tightness, sleeve pitch, and hem curvature so that each piece retains its architectural geometry through years of wear.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="bg-raw-surface border border-raw-border p-4">
              <span className="font-display font-black text-2xl text-raw-accent block">450 GSM</span>
              <span className="font-mono text-[11px] text-raw-muted uppercase">Custom Heavy Knits</span>
            </div>
            <div className="bg-raw-surface border border-raw-border p-4">
              <span className="font-display font-black text-2xl text-raw-accent block">UNISEX</span>
              <span className="font-mono text-[11px] text-raw-muted uppercase">Fluid Oversized Cut</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pillar Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-20">
        <div className="border-t border-b border-raw-border py-4 mb-8 flex justify-between items-center font-mono text-xs uppercase tracking-wider text-raw-muted">
          <span>OUR PRODUCTION MANIFESTO</span>
          <span>EST. 2026</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <Feather className="w-6 h-6 text-raw-accent" />
            <h3 className="font-display font-bold text-xl uppercase tracking-wider text-raw-cream">
              CUSTOM MILLED YARN
            </h3>
            <p className="font-mono text-xs text-raw-muted leading-relaxed">
              We commission bespoke knitting runs directly from select weavers across India, avoiding off-the-shelf synthetics and guaranteeing uniform drape.
            </p>
          </div>

          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <Compass className="w-6 h-6 text-raw-accent" />
            <h3 className="font-display font-bold text-xl uppercase tracking-wider text-raw-cream">
              STRICT PATTERN RIGOR
            </h3>
            <p className="font-mono text-xs text-raw-muted leading-relaxed">
              Each drop undergoes dozens of physical sampling revisions. We balance modern boxy volume with anatomical movement for maximum comfort.
            </p>
          </div>

          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <ShieldCheck className="w-6 h-6 text-raw-accent" />
            <h3 className="font-display font-bold text-xl uppercase tracking-wider text-raw-cream">
              TRANSPARENT VALUE
            </h3>
            <p className="font-mono text-xs text-raw-muted leading-relaxed">
              Direct-from-atelier pricing with zero artificial distributor markups. Every rupee is invested in textile weight and construction resilience.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-raw-surface border border-raw-border p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
              EXPLORE THE CURRENT EDITION
            </h2>
            <p className="font-mono text-xs text-raw-muted uppercase tracking-wider mt-1">
              Curated garments in stock and ready for immediate domestic dispatch.
            </p>
          </div>
          <Link
            to="/shop"
            className="px-8 py-4 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-black text-sm tracking-widest uppercase transition-colors flex items-center gap-3 shrink-0"
          >
            DISCOVER COLLECTION <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
