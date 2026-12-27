import React, { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../lib/api.js';
import { useStorefront } from '../context/StorefrontContext.js';
import { PhotoStackLoader } from '../components/PhotoStackLoader.js';
import { CampaignHero } from '../components/home/CampaignHero.js';
import { RedSloganStrip } from '../components/home/RedSloganStrip.js';
import { InteractiveClothingRack } from '../components/clothing-rack/InteractiveClothingRack.js';
import { SaleGrid } from '../components/home/SaleGrid.js';
import { ScrollVideoSection } from '../components/home/ScrollVideoSection.js';
import { ReelsStrip } from '../components/home/ReelsStrip.js';
import { CategoryMosaic } from '../components/home/CategoryMosaic.js';
import { EditorialCampaign } from '../components/home/EditorialCampaign.js';

export const HomePage: React.FC = () => {
  const { settings } = useStorefront();
  const [products, setProducts] = useState<any[]>([]);
  const [isLoaderFinished, setIsLoaderFinished] = useState(() => {
    try {
      return Boolean(typeof window !== 'undefined' && sessionStorage.getItem('forme_intro_viewed'));
    } catch {
      return false;
    }
  });

  const handleLoaderComplete = useCallback(() => {
    try {
      sessionStorage.setItem('forme_intro_viewed', '1');
    } catch {
      // Ignore storage access errors cleanly
    }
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
    <div className="min-h-screen text-raw-cream">
      {/* Photo-Stack Loader (Plays once per browser tab session) */}
      {!isLoaderFinished && (
        <PhotoStackLoader
          onComplete={handleLoaderComplete}
          heroPosterUrl={settings.campaignHero?.imageUrl || '/uploads/brand/drip-sense-hero-campaign-1344.webp'}
        />
      )}

      {/* Main Homepage Flow */}
      <main className={`transition-opacity duration-500 ${isLoaderFinished ? 'opacity-100' : 'opacity-0'}`}>
        {/* Section A: 4-Model Campaign Hero + Downward Featured Cuts Marquee */}
        <CampaignHero
          products={products}
          onReplayIntro={() => {
            try {
              sessionStorage.removeItem('forme_intro_viewed');
            } catch {}
            window.location.reload();
          }}
        />

        {/* Section B: Full-Width Red Moving Slogan Strip */}
        <RedSloganStrip />

        {/* Section C: Interactive Wardrobe Rack */}
        <InteractiveClothingRack products={products} />

        {/* Section D: Seasonal Sale Grid (hidden automatically when 0 active sale items) */}
        <SaleGrid products={products} />

        {/* Section E: Scroll-Driven Campaign Video & Angled Reveal into Categories */}
        <ScrollVideoSection refreshTrigger={products.length} />

        {/* Section F: Category Mosaic (real active categories only) */}
        <CategoryMosaic products={products} />

        {/* Section G: Why Choose Drip sense — Instagram Reels Strip (hidden automatically if 0 reels) */}
        <ReelsStrip />

        {/* Section H: Editorial Campaign Banner */}
        <EditorialCampaign />
      </main>
    </div>
  );
};
