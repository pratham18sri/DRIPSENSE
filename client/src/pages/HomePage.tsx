import React, { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../lib/api.js';
import { PhotoStackLoader } from '../components/PhotoStackLoader.js';
import { CampaignHero } from '../components/home/CampaignHero.js';
import { InteractiveClothingRack } from '../components/clothing-rack/InteractiveClothingRack.js';
import { SaleGrid } from '../components/home/SaleGrid.js';
import { ReelsStrip } from '../components/home/ReelsStrip.js';
import { CategoryMosaic } from '../components/home/CategoryMosaic.js';
import { EditorialCampaign } from '../components/home/EditorialCampaign.js';
import { StoresSection } from '../components/home/StoresSection.js';

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoaderFinished, setIsLoaderFinished] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setIsLoaderFinished(true);
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await apiRequest<{ products: any[] }>('/products?limit=24');
        setProducts(data.products || []);
      } catch (err) {
        console.error('Failed to load homepage products:', err);
      }
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-raw-bg text-raw-cream">
      {/* Photo-Stack Loader */}
      {!isLoaderFinished && (
        <PhotoStackLoader onComplete={handleLoaderComplete} />
      )}

      {/* Main Homepage Flow */}
      <main className={`transition-opacity duration-500 ${isLoaderFinished ? 'opacity-100' : 'opacity-0'}`}>
        {/* Section A: Hero Campaign (70/30 Split Hero with Downward Featured Cuts Marquee) */}
        <CampaignHero products={products} />

        {/* Section B: Interactive Wardrobe Rack */}
        <InteractiveClothingRack products={products} />

        {/* Section C: Seasonal Sale Grid (hidden automatically when 0 active sale items) */}
        <SaleGrid products={products} />

        {/* Section D: Why Choose Drip sense — Instagram Reels Strip (hidden automatically if 0 reels) */}
        <ReelsStrip />

        {/* Section E: Category Mosaic (real active categories only) */}
        <CategoryMosaic products={products} />

        {/* Section F: Editorial Campaign Banner */}
        <EditorialCampaign />

        {/* Section G: Operating Locations & Verified Contacts */}
        <StoresSection />
      </main>

      {/* Intro Replay Trigger */}
      {isLoaderFinished && (
        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem('forme_intro_viewed');
            window.location.reload();
          }}
          title="Replay intro animation"
          className="fixed bottom-4 left-4 z-30 font-mono text-xs uppercase tracking-wider text-[#A6A59A] hover:text-[#FF1717] bg-[#101010]/85 border border-[#2C2C2C] px-2.5 py-1 opacity-50 hover:opacity-100 transition-opacity"
        >
          ↻ REPLAY INTRO
        </button>
      )}
    </div>
  );
};
