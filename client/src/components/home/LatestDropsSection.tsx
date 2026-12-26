import React from 'react';
import { Link } from 'react-router-dom';
import { EditorialSectionTitle } from '../EditorialSectionTitle.js';

export const LatestDropsSection: React.FC = () => {
  return (
    <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto border-b border-raw-border">
      <EditorialSectionTitle
        italicPrefix="latest"
        title="DROPS"
        viewAllLink="/drops"
        viewAllText="VIEW ALL DROPS"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <Link
          to="/drops"
          className="group relative bg-raw-surface border border-raw-border overflow-hidden aspect-[4/3] md:aspect-[16/10] flex flex-col justify-end p-6 md:p-8"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
          <img
            src="/uploads/articles/ds-spine-star-panelled-tee/hanger-front-v2.webp"
            alt="Drip sense Acid-Wash Spine Star Tee"
            className="absolute inset-0 w-full h-full object-contain p-6 transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="relative z-20 space-y-2">
            <span className="font-mono text-xs text-raw-accent uppercase tracking-widest block">
              DROP ARCHIVE · TEES &amp; JERSEYS
            </span>
            <h3 className="font-condensed font-semibold text-2xl md:text-4xl uppercase text-raw-cream group-hover:text-raw-accent transition-colors">
              SPINE STAR &amp; EYE GRAPHIC DROPS
            </h3>
          </div>
        </Link>

        <Link
          to="/drops"
          className="group relative bg-raw-surface border border-raw-border overflow-hidden aspect-[4/3] md:aspect-[16/10] flex flex-col justify-end p-6 md:p-8"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
          <img
            src="/uploads/articles/ds-katana-star-zip-hoodie/hanger-front-v2.webp"
            alt="Drip sense Katana Zip Hoodie"
            className="absolute inset-0 w-full h-full object-contain p-6 transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="relative z-20 space-y-2">
            <span className="font-mono text-xs text-raw-accent uppercase tracking-widest block">
              DROP ARCHIVE · HOODIES &amp; LOWERS
            </span>
            <h3 className="font-condensed font-semibold text-2xl md:text-4xl uppercase text-raw-cream group-hover:text-raw-accent transition-colors">
              KATANA ZIP HOODIE &amp; FLEECE LOWER
            </h3>
          </div>
        </Link>
      </div>
    </section>
  );
};
