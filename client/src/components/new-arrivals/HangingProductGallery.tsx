import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HangingProductCard, HangingCardData } from './HangingProductCard.js';

interface HangingProductGalleryProps {
  products: any[];
}

export const HangingProductGallery: React.FC<HangingProductGalleryProps> = ({ products }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileOffset, setMobileOffset] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check window width and reduced motion
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);

    return () => {
      window.removeEventListener('resize', checkMobile);
      mq.removeEventListener('change', handler);
    };
  }, []);

  // Filter strictly active, non-demo products
  const validProducts = useMemo(() => {
    return (products || []).filter(
      (p) => p && p.status === 'active' && !p.isDemoData && Number(p.basePricePaise) > 0
    );
  }, [products]);

  // Featured 5 products for desktop hanging string
  const featuredCards: HangingCardData[] = useMemo(() => {
    if (validProducts.length === 0) return [];

    // Configurations matching reference video (5 cards with staggered heights & resting angles)
    const cardConfigs = [
      { xPercent: 12, restingAngle: -14, hoverAngle: -18 },
      { xPercent: 31, restingAngle: 7, hoverAngle: 11 },
      { xPercent: 50, restingAngle: 0, hoverAngle: 4 },
      { xPercent: 69, restingAngle: -7, hoverAngle: -11 },
      { xPercent: 88, restingAngle: 16, hoverAngle: 20 },
    ];

    // Mathematical curve calculation for string height: y0 + 2*p*(1-p)*(ySag - y0)
    const y0 = 55;
    const ySag = 350;
    const delta = ySag - y0;

    const count = Math.min(5, validProducts.length);
    const items = validProducts.slice(0, count);

    return items.map((product, idx) => {
      const config = cardConfigs[idx] || cardConfigs[2];
      const p = config.xPercent / 100;
      const yPx = y0 + 2 * p * (1 - p) * delta;

      return {
        product,
        restingAngle: config.restingAngle,
        hoverAngle: config.hoverAngle,
        xPercent: config.xPercent,
        yPx,
      };
    });
  }, [validProducts]);

  // Mobile slice (3 cards at a time)
  const mobileVisibleCards = useMemo(() => {
    if (validProducts.length === 0) return [];
    const mobileConfigs = [
      { xPercent: 18, restingAngle: -10, hoverAngle: -14 },
      { xPercent: 50, restingAngle: 0, hoverAngle: 4 },
      { xPercent: 82, restingAngle: 12, hoverAngle: 16 },
    ];

    const y0 = 45;
    const ySag = 260;
    const delta = ySag - y0;

    const slice = [];
    for (let i = 0; i < 3; i++) {
      const pIdx = (mobileOffset + i) % validProducts.length;
      const product = validProducts[pIdx];
      if (product) {
        const config = mobileConfigs[i];
        const p = config.xPercent / 100;
        const yPx = y0 + 2 * p * (1 - p) * delta;
        slice.push({
          product,
          restingAngle: config.restingAngle,
          hoverAngle: config.hoverAngle,
          xPercent: config.xPercent,
          yPx,
        });
      }
    }
    return slice;
  }, [validProducts, mobileOffset]);

  const displayedCards = isMobile ? mobileVisibleCards : featuredCards;
  const activeHoveredProduct = displayedCards.find((c) => c.product._id === hoveredId)?.product;

  const handlePrevMobile = () => {
    setMobileOffset((prev) => (prev - 1 + validProducts.length) % validProducts.length);
  };

  const handleNextMobile = () => {
    setMobileOffset((prev) => (prev + 1) % validProducts.length);
  };

  if (validProducts.length === 0) {
    return (
      <div className="w-full h-80 flex flex-col items-center justify-center font-mono text-xs text-[#A6A59A] uppercase tracking-widest">
        <span>NEW ATELIER ARRIVALS COMING SOON</span>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden select-none py-4 sm:py-8 flex flex-col items-center">
      {/* Curved Hanging String Stage */}
      <div className="relative w-full max-w-[1320px] h-[480px] sm:h-[540px] md:h-[580px] px-2 sm:px-6">
        {/* 1. Responsive SVG Sagging String (Behind the clips/cards) */}
        <svg
          viewBox="0 0 1000 360"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-0 w-full h-[360px] pointer-events-none z-0 overflow-visible"
        >
          {/* Subtle string glow for visibility on dark background */}
          <path
            d="M 0 55 Q 500 350 1000 55"
            stroke="#FF1717"
            strokeWidth="3.5"
            strokeOpacity="0.15"
            fill="none"
          />
          {/* Main Hanging Metallic String (Soft cream/grey) */}
          <path
            d="M 0 55 Q 500 350 1000 55"
            stroke="#DCDAD0"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left Anchor Bracket */}
          <circle cx="2" cy="55" r="4" fill="#EAE8D4" stroke="#121212" strokeWidth="1.5" />
          {/* Right Anchor Bracket */}
          <circle cx="998" cy="55" r="4" fill="#EAE8D4" stroke="#121212" strokeWidth="1.5" />
        </svg>

        {/* 2. Hanging Cards along the String */}
        <div className="relative w-full h-full">
          {displayedCards.map((card) => (
            <HangingProductCard
              key={card.product._id}
              card={card}
              isHovered={hoveredId === card.product._id}
              onHover={() => setHoveredId(card.product._id)}
              onLeave={() => setHoveredId(null)}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>

        {/* Mobile Navigation Arrows (Visible only on smaller screens) */}
        {isMobile && validProducts.length > 3 && (
          <div className="absolute bottom-4 left-0 right-0 flex items-center justify-between px-6 z-40 pointer-events-auto">
            <button
              type="button"
              onClick={handlePrevMobile}
              className="p-2.5 rounded-full bg-[#161616]/90 border border-[#2C2C2C] text-[#F0EFDA] hover:text-[#FF1717] hover:border-[#FF1717] shadow-xl transition-colors"
              aria-label="Previous new arrivals"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-mono text-[10px] text-[#A6A59A] uppercase tracking-widest bg-[#121212]/80 px-3 py-1 border border-[#2C2C2C]">
              {mobileOffset + 1} - {Math.min(mobileOffset + 3, validProducts.length)} /{' '}
              {validProducts.length}
            </span>
            <button
              type="button"
              onClick={handleNextMobile}
              className="p-2.5 rounded-full bg-[#161616]/90 border border-[#2C2C2C] text-[#F0EFDA] hover:text-[#FF1717] hover:border-[#FF1717] shadow-xl transition-colors"
              aria-label="Next new arrivals"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* 3. Stable Bottom Caption Pill (Zero layout shift on hover) */}
      <div className="mt-2 min-h-[50px] w-full max-w-xl px-4 flex items-center justify-center shrink-0 z-30">
        <div className="w-full py-2.5 px-6 rounded-full bg-[#121212]/90 backdrop-blur-md border border-[#2C2C2C] shadow-[0_8px_30px_rgba(0,0,0,0.85)] flex items-center justify-between font-mono text-xs transition-all duration-200">
          {activeHoveredProduct ? (
            <>
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="w-2 h-2 rounded-full bg-[#FF1717] animate-pulse shrink-0" />
                <span className="font-bold text-[#F0EFDA] uppercase tracking-wider truncate">
                  {activeHoveredProduct.title}
                </span>
                <span className="text-[#A6A59A] hidden sm:inline uppercase text-[10px] tracking-wider">
                  [{activeHoveredProduct.category || 'NEW'}]
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-4">
                <span className="text-[#FF1717] font-black tracking-wide">
                  ₹
                  {(
                    (activeHoveredProduct.basePricePaise ||
                      activeHoveredProduct.pricePaise ||
                      499900) / 100
                  ).toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] bg-[#FF1717] text-white px-2.5 py-0.5 font-bold uppercase tracking-wider hidden sm:inline shadow-sm">
                  VIEW [ENTER]
                </span>
              </div>
            </>
          ) : (
            <div className="w-full text-center text-[#A6A59A] uppercase text-[11px] tracking-widest font-medium">
              HOVER ANY PIECE TO INSPECT ROTATION · CLICK TO VIEW PRODUCT &amp; BUY
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
