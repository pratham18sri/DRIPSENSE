import React from 'react';
import { Link } from 'react-router-dom';

export const EditorialCampaign: React.FC = () => {
  return (
    <section className="relative w-full py-32 px-6 bg-gradient-to-b from-[#101010]/70 via-[#161211]/85 to-[#101010]/70 border-b border-raw-border overflow-hidden flex flex-col items-center justify-center text-center">
      {/* Background Ambience */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none select-none">
        <span className="font-display font-black text-[18vw] uppercase text-raw-cream tracking-tighter whitespace-nowrap">
          DRIP SENSE
        </span>
      </div>

      <div className="relative z-10 max-w-3xl space-y-6">
        {/* Centered Lockup: DRIP SENSE + script "streetwear" */}
        <div className="relative inline-block">
          <h2 className="font-display font-black text-5xl sm:text-7xl md:text-8xl uppercase text-raw-cream tracking-tight leading-none">
            DRIP SENSE
          </h2>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif italic text-3xl sm:text-4xl md:text-5xl text-raw-accent font-normal transform -rotate-6 select-none pointer-events-none whitespace-nowrap">
            streetwear
          </span>
        </div>

        <p className="font-mono text-xs md:text-sm uppercase tracking-widest text-raw-muted max-w-xl mx-auto leading-relaxed">
          TAILORED FOR THOSE WHO COMMAND STRUCTURE. DROP SHOULDERS, WIDE HEMLINES, AND ARCHITECTURAL PROPORTIONS.
        </p>

        <div className="pt-4">
          <Link
            to="/shop"
            className="inline-block px-8 py-3.5 border border-raw-cream text-raw-cream font-mono text-xs uppercase tracking-widest hover:bg-raw-accent hover:border-raw-accent hover:text-white transition-colors shadow-2xl"
          >
            SHOP COLLECTION
          </Link>
        </div>
      </div>
    </section>
  );
};
